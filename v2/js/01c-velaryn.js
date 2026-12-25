// Velaryn: a segunda expedição. Começa nos terraços mais altos da cidade e desce até o esgoto do dragão.
// Só dados: tropa, oficiais, andares e textos. As regras da luta continuam em 03-batalha.js.
(function (G) {
'use strict';
const BT = G.BT, { c, p, g } = BT.golpe;

/* ───────── Tropa: a família do ácido ─────────
   longe: luta de longe. tiro: dispara reto. joga: arremessa em arco e deixa poça. cospe: a mordida respinga ácido. */
Object.assign(BT.TROPAS, {
  kob: { nome: ['Kobold de Ácido', 'Acid Kobold'], hp: 17, vel: 6.7, raio: .34, dist: 1.5, dano: 3, carga: .42, alc: 1.9, peso: .8, alt: 1.15 },
  frasco: { nome: ['Kobold dos Frascos', 'Flask Kobold'], hp: 21, vel: 5, raio: .36, dist: 9, dano: 5, carga: .95, alc: 14, peso: .8, alt: 1.2, longe: 1, joga: { k: 'frasco', r: 1.75, T: .95, poca: 4 } },
  band: { nome: ['Bandido do Dragão', 'Dragon Bandit'], hp: 32, vel: 5.4, raio: .42, dist: 1.8, dano: 6, carga: .5, alc: 2.5, peso: 1, alt: 1.8 },
  arpao: { nome: ['Bandido do Arpão', 'Harpoon Bandit'], hp: 27, vel: 4.7, raio: .42, dist: 2.7, dano: 5, carga: .62, alc: 3.3, peso: 1, alt: 1.8 },
  besta: { nome: ['Bandido Besteiro', 'Crossbow Bandit'], hp: 20, vel: 4.2, raio: .42, dist: 11, dano: 6, carga: 1.25, alc: 16, peso: 1, alt: 1.8, longe: 1, tiro: { v: 19, vis: 'virote' } },
  porta: { nome: ['Bandido da Porta', 'Door Bandit'], hp: 50, vel: 3.9, raio: .52, dist: 2, dano: 6, carga: .7, alc: 2.6, peso: 1.5, alt: 1.85, escudo: 1 },
  cria: { nome: ['Cria de Dragão Ácido', 'Acid Dragonspawn'], hp: 165, vel: 4.6, raio: .9, dist: 2.8, dano: 10, carga: .84, alc: 3.9, peso: 3, alt: 1.75, firme: 1, cospe: 1 },
  sete: { nome: ['Guarda das Sete Portas', 'Seven Gates Guard'], hp: 92, vel: 6.3, raio: .42, dist: 2.4, dano: 11, carga: .34, alc: 3.4, peso: 1.4, alt: 1.8, aliado: 1 }
});

/* ───────── Oficiais ─────────
   Além das áreas de aviso comuns, estes golpes têm:
   joga  lança coisas em arco (n, medida e atraso dizem quantas, a que distância e em que ritmo)
   atira leque de lâminas que voam reto        puxa    traz quem foi pego para perto
   dura  fica ligado: bate a cada tique, varre em graus ou anda atrás do alvo
   some  some na fumaça e volta pelas costas   mergulha afunda e sai embaixo do alvo
   poca  segundos de ácido no chão             empurra  joga para longe
   tromba bate na parede e fica tonto          vira     área nas costas
   seg   só entra em sequência de outro golpe     corre  atravessa o campo e fere no caminho. */
Object.assign(BT.OFICIAIS, {
  corrente: {
    nome: ['Mão de Corrente', 'Chain Hand'], titulo: ['Cobrador das docas', 'Dockside debt collector'],
    hp: 880, vel: 5.2, raio: .6, postura: 56, cor: 'ffb65c', arma: 'corrente', alt: 2.05,
    entra: ['Cê deve pedágio, visse? E eu cobro é puxando.', 'You owe a toll, see? And I collect by the yank.'],
    cai: ['Oxe... a corrente foi quebrar logo do meu lado.', 'Well, now... the chain had to snap on my end.'],
    golpes: [
      { id: 'fisga', f: 'linha', raio: 13.5, medida: 1.05, carga: .88, rec: .16, dano: 9, puxa: 1, min: 4.5, max: 14, seq: 1, anim: [p(0, 0)] },
      { id: 'colhe', f: 'arco', raio: 4.8, medida: 85, carga: .46, rec: .85, dano: 14, avanca: 1.4, max: 6, seg: 1, anim: [c(0, 0, 16, 130, -118, { ag: .1 })] },
      { id: 'cirandar', f: 'pulso', raio: 4.7, carga: .85, dura: 2, tique: .45, anda: 1.05, rec: 1.15, dano: 9, max: 9, anim: [g(0, 0, 1)] },
      { id: 'chicote', f: 'linha', raio: 9.5, medida: 1.5, carga: .72, rec: .75, dano: 15, max: 9.5, anim: [c(0, 0, 90, 160, -50, { ag: .3 })] }]
  },
  telhados: {
    nome: ['Sete Telhados', 'Seven Rooftops'], titulo: ['Some antes do grito', 'Gone before you can shout'],
    hp: 720, vel: 7.6, raio: .48, postura: 46, cor: 'd59bff', arma: 'adagas', alt: 1.8,
    entra: ['Atrás de você. Brincadeira. Ou não.', 'Behind you. Kidding. Or not.'],
    cai: ['Errei o pulo... Finge que não viu.', "Missed my jump... Pretend you didn't see that."],
    golpes: [
      { id: 'costas', f: 'arco', raio: 3.9, medida: 80, carga: 1, rec: .6, dano: 15, some: 1, max: 17, anim: [c(0, 0, 40, 130, -110, { arma: 1 }), c(0, 0, 140, 130, -110, { arma: 2 })] },
      { id: 'facas', f: 'arco', raio: 12, medida: 34, carga: .7, rec: .5, dano: 8, min: 4, max: 15, atira: { n: 5, abre: 15, v: 18, vis: 'faca' }, anim: [c(0, 0, 176, 120, -110, { arma: 3 })] },
      { id: 'risco', f: 'arco', raio: 3.8, medida: 72, carga: .4, rec: .14, dano: 9, avanca: 2.6, max: 6, seq: 1, anim: [c(0, 0, 20, 125, -110, { arma: 1 })] },
      { id: 'risco2', f: 'arco', raio: 3.8, medida: 72, carga: .3, rec: .14, dano: 9, avanca: 2.2, max: 7, seq: 1, seg: 1, anim: [c(0, 0, 160, 125, -110, { arma: 2 })] },
      { id: 'risco3', f: 'linha', raio: 7.5, medida: 1.1, carga: .5, rec: .8, dano: 14, avanca: 6.5, max: 8, seg: 1, anim: [p(0, 0)] },
      { id: 'fumaca', f: 'salva', raio: 2.5, medida: 4.2, n: 3, joga: 'fumaca', atraso: .1, voa: .8, carga: .6, rec: .45, dano: 10, min: 3, max: 16, espera: 9, anim: [c(0, 0, -90, 60, -140, { arma: 3 })] }]
  },
  barril: {
    nome: ['Pança de Barril', 'Barrel Belly'], titulo: ['Carrega o que ninguém quer cheirar', 'Hauls what no one wants to sniff'],
    hp: 1080, vel: 4.3, raio: .95, postura: 72, cor: 'ff8a5e', arma: 'marreta', alt: 2.2, firme: 1,
    entra: ['Bah, vivente, abre caminho que isto aqui derrama!', 'Och, clear the way! This stuff spills!'],
    cai: ['Tchê... quem derramou fui eu.', "Aye, well... 'twas me that spilled."],
    golpes: [
      { id: 'tonel', f: 'alvo', raio: 3.7, n: 1, joga: 'tonel', voa: 1.05, carga: .75, rec: .55, dano: 18, poca: 5, min: 4, max: 20, anim: [c(0, 0, 90, 165, -40, { ag: .3 })] },
      { id: 'atropela', f: 'linha', raio: 15, medida: 1.75, carga: 1.05, rec: 1.1, dano: 20, avanca: 14, corre: .44, tromba: 1, min: 4.5, max: 16, anim: [p(0, 0)] },
      { id: 'pancada', f: 'pulso', raio: 5, carga: .82, rec: .8, dano: 15, empurra: 13, max: 5.5, anim: [c(0, 0, 90, 160, -50, { ag: .3 })] },
      { id: 'varre', f: 'arco', raio: 5.4, medida: 78, carga: .64, rec: .6, dano: 13, avanca: 1.5, max: 6, anim: [c(0, 0, 8, 130, -120, { ag: .1 })] }]
  },
  garras: {
    nome: ['Três Garras', 'Three Claws'], titulo: ['Manda nos bandidos do dragão', "Runs the dragon's bandits"],
    hp: 980, vel: 6.2, raio: .5, postura: 62, cor: 'ffd23e', arma: 'sabre', alt: 1.95,
    entra: ['A cidade dorme em cima de um dragão e nem sabe. Eu sei. Eu trabalho pra ele.', 'The city sleeps on top of a dragon and has no idea. I do. I work for him.'],
    cai: ['Então desce. Desce e vai ver quem é que paga a gente.', "Go on down, then. Go down and see who's paying us."],
    golpes: [
      { id: 'garra', f: 'garra', raio: 9.5, medida: .62, passo: 2.5, carga: .92, rec: .75, dano: 17, avanca: 1.4, poca: 2.6, max: 9.5, anim: [c(0, 0, 92, 158, -48, { ag: .28 })] },
      { id: 'meia', f: 'arco', raio: 4.6, medida: 78, carga: .46, rec: .18, dano: 12, avanca: 2.2, max: 6.5, seq: 1, anim: [c(0, 0, 24, 128, -112)] },
      { id: 'meia2', f: 'arco', raio: 4.6, medida: 78, carga: .36, rec: .18, dano: 12, avanca: 2, max: 7, seq: 1, seg: 1, anim: [c(0, 0, 186, 122, -112)] },
      { id: 'bote', f: 'linha', raio: 12, medida: 1.05, carga: .66, rec: .8, dano: 17, avanca: 10.5, min: 3, max: 14, anim: [p(0, 0)] },
      { id: 'chuvisco', f: 'salva', raio: 2.2, medida: 4.4, n: 5, joga: 'frasco', atraso: .07, voa: .95, carga: .62, rec: .5, dano: 11, poca: 3.6, min: 5, max: 20, espera: 6, anim: [c(0, 0, -90, 60, -140)] }]
  },
  borbulha: {
    nome: ['Borbulha', 'Bubbles'], titulo: ['Alquimista que prova tudo', 'The alchemist who tastes everything'],
    hp: 900, vel: 7, raio: .5, postura: 48, cor: '9dff6a', arma: 'frasco', alt: 1.35, arisco: 6.5, cresce: { em: .52, esc: 1.75 },
    entra: ['Verde queima! Verde-verde queima mais! Quer provar? Quer-quer?', 'Green burns! Green-green burns more! Want a taste? Want-want?'],
    vira: ['Esse aqui eu nunca provei... Opa. OPA!', 'Never tried this one... Oops. OOPS!'],
    cai: ['Receita errada-errada. Anota aí pra mim?', 'Wrong-wrong recipe. Write that down for me?'],
    golpes: [
      { id: 'frascos', f: 'salva', raio: 2.1, medida: 3.9, n: 5, joga: 'frasco', atraso: .09, voa: .95, carga: .6, rec: .4, dano: 11, poca: 4, max: 20, ate: 1, anim: [c(0, 0, 80, 130, -60)] },
      { id: 'pulinho', f: 'alvo', raio: 3.4, carga: .95, rec: .7, dano: 15, min: 3, max: 17, pula: 1, roxo: 1, poca: 3, ate: 1, anim: [c(0, 0, 90, 160, -50, { ag: .4 })] },
      { id: 'tapa', f: 'arco', raio: 5.2, medida: 80, carga: .58, rec: .22, dano: 15, avanca: 2, max: 7, fase: 2, seq: 1, anim: [c(0, 0, 14, 130, -118)] },
      { id: 'tapa2', f: 'arco', raio: 5.4, medida: 80, carga: .44, rec: .75, dano: 15, avanca: 2, max: 8, fase: 2, seg: 1, anim: [c(0, 0, 170, 130, -118)] },
      { id: 'quica', f: 'alvo', raio: 5.4, carga: 1.1, rec: .75, dano: 20, min: 3, max: 20, pula: 1, roxo: 1, poca: 3.4, fase: 2, anim: [c(0, 0, 90, 165, -50, { ag: .4 })] },
      { id: 'arroto', f: 'arco', raio: 8.5, medida: 38, carga: .95, rec: .9, dano: 14, empurra: 15, poca: 3, max: 8, fase: 2, espera: 6, anim: [p(0, 0)] }]
  },
  comporta: {
    nome: ['Comporta', 'Floodgate'], titulo: ['Dono das válvulas', 'Keeper of the valves'],
    hp: 1020, vel: 4.6, raio: .8, postura: 74, cor: 'ffce7a', arma: 'valvula', alt: 2.25, firme: 1, muralha: 1,
    entra: ['Trinta anos consertando esse cano. Hoje eu só abro.', 'Thirty years I mended these pipes. These days I just open them.'],
    cai: ['Fecha a válvula pra mim... É pra direita.', 'Close the valve for me... It turns to the right.'],
    golpes: [
      { id: 'empurrao', f: 'linha', raio: 8.5, medida: 1.7, carga: .78, rec: .7, dano: 16, avanca: 6.5, empurra: 9, max: 9, anim: [p(0, 0)] },
      { id: 'chave', f: 'arco', raio: 5, medida: 76, carga: .6, rec: .55, dano: 14, avanca: 1.5, max: 6, anim: [c(0, 0, 14, 128, -115)] },
      { id: 'mangueira', f: 'arco', raio: 10, medida: 13, varre: 44, carga: .95, dura: 1.35, tique: .3, rec: .85, dano: 11, poca: 2.4, max: 10, espera: 5, anim: [p(0, 0)] },
      { id: 'valvula', f: 'faixas', raio: 20, medida: 1.6, n: 5, carga: 1.35, rec: .9, dano: 16, max: 40, roxo: 1, espera: 11, anim: [c(0, 0, 90, 168, -52, { ag: .3 })] }]
  },
  ralo: {
    nome: ['Rei do Ralo', 'King of the Drain'], titulo: ['Chefe da toca, coroa de tampinha', 'Lord of the den, crown of bottle caps'],
    hp: 940, vel: 5.8, raio: .62, postura: 58, cor: 'ffe45e', arma: 'cetro', alt: 1.75, chama: 1,
    entra: ['Toca minha! Ralo meu! No ovo do chefão ninguém-ninguém encosta!', "My den! My drain! Nobody-nobody touches the big boss's eggs!"],
    cai: ['Tá bom, tá bom... fica com o ralo.', 'Fine, fine... keep the drain.'],
    golpes: [
      { id: 'rugido', f: 'arco', raio: 10, medida: 36, carga: 1, rec: .75, dano: 11, empurra: 17, berra: 5, roxo: 1, max: 9.5, espera: 7, anim: [p(0, 0)] },
      { id: 'cetro', f: 'arco', raio: 4.4, medida: 78, carga: .46, rec: .18, dano: 11, avanca: 2.2, max: 5.5, seq: 1, anim: [c(0, 0, 24, 128, -112)] },
      { id: 'cetro2', f: 'linha', raio: 7.5, medida: 1.5, carga: .58, rec: .8, dano: 15, avanca: 2, max: 8, seg: 1, anim: [c(0, 0, 90, 160, -50, { ag: .3 })] },
      { id: 'bueiro', f: 'alvo', raio: 4.2, carga: 1.4, rec: .8, dano: 18, max: 24, mergulha: 1, roxo: 1, poca: 3, espera: 7, anim: [c(0, 0, -84, 82, -150)] }]
  },
  // O nome próprio do dragão ainda é do autor. Até lá ele usa o título que está nos documentos.
  dragao: {
    nome: ['Dragão Negro do Esgoto', 'Black Dragon of the Sewer'], titulo: ['Exilado de Vyrmheim', 'Exile of Vyrmheim'],
    modos: { ar: ['No ar: apare a rasante', 'Airborne: parry the swoop'], caido: ['Derrubado: bata agora', 'Downed: strike now'], chao: ['No chão: luta de perto', 'Grounded: close combat'], agua: ['No ácido: troque de plataforma', 'In the acid: switch platforms'] },
    hp: 6900, vel: 4.7, raio: 1.55, postura: 170, cor: 'b8ff50', avisa: 'ffa24a', arma: 'dragao', alt: 3.1, firme: 1, chefe: 1, giro: 2.7, emerge: 1, longo: 1.5, holo: .22,
    /* O ciclo da luta. Em cada modo a ordem dos golpes é fixa, uma lista por fase.
       No ar ele só desce na rasante: aparou, ele cai e luta no chão. Depois de quatro rasantes sem aparo, mergulha sozinho. */
    ciclo: {
      rasantes: 4, tonto: 3.3, queda: .035, chao: { t: 17, tira: .22 },
      ar: [['cuspe', 'rasante', 'alaga', 'rasante'], ['cuspe', 'rasante', 'alaga', 'rasante', 'chuva', 'rasante'], ['cuspe', 'rasante', 'rasante', 'alaga', 'rasante', 'chuva', 'rasante']],
      agua: [['bote', 'mare', 'baleia'], ['bote', 'jato', 'mare', 'baleia'], ['bote', 'mare', 'jato', 'baleia']]
    },
    entra: ['Lá em cima vocês me chamaram de lenda. Depois, de praga. Aqui embaixo me chamam de senhor.', 'Up there you called me a legend. Then a plague. Down here they call me master.'],
    fase2: ['Vyrmheim me jogou fora. Foi a água de vocês que me trouxe. Culpem a água!', 'Vyrmheim cast me out. It was your water that carried me here. Blame the water!'],
    fase3: ['Então afundem comigo! Que a cidade inteira beba o que eu bebi!', 'Then sink with me! Let the whole city drink what I drank!'],
    cai: ['Existe um ralo mais fundo... Sempre existe.', 'There is a deeper drain... There always is.'],
    golpes: [
      // No chão, de perto
      { id: 'mordida', modo: 'chao', f: 'arco', raio: 6.6, medida: 40, carga: .62, rec: .2, dano: 13, avanca: 2.6, max: 8, seq: 1 },
      { id: 'patada', modo: 'chao', f: 'arco', raio: 6.6, medida: 82, carga: .5, rec: .85, dano: 14, avanca: 1.2, max: 9, seg: 1 },
      { id: 'cauda', modo: 'chao', f: 'arco', raio: 8, medida: 92, vira: 1, carga: .66, rec: .6, dano: 13, max: 9, costas: 1 },
      { id: 'sopro', modo: 'chao', f: 'arco', raio: 14, medida: 14, varre: 40, carga: 1.25, dura: 1.55, tique: .26, rec: 1, dano: 10, poca: 2.8, max: 15, espera: 6 },
      { id: 'pisao', modo: 'chao', f: 'anel', raio: 12.5, medida: 4.6, carga: 1.15, rec: .95, dano: 18, max: 12.5, roxo: 1 },
      { id: 'vendaval', modo: 'chao', f: 'pulso', raio: 9.5, carga: .95, rec: .55, dano: 7, empurra: 21, max: 9, fase: 2, espera: 9 },
      // No ar
      { id: 'cuspe', modo: 'ar', f: 'salva', raio: 2.8, medida: 2.6, n: 3, joga: 'cuspe', atraso: .32, voa: .9, carga: .7, rec: .6, dano: 10, poca: 2.4, max: 60 },
      { id: 'rasante', modo: 'ar', f: 'linha', raio: 20, medida: 2, carga: 1.05, rec: 1.7, dano: 13, rasa: 1, max: 60 },
      { id: 'alaga', modo: 'ar', f: 'placa', placas: 1, raio: 9, carga: 2.1, rec: .7, dano: 18, roxo: 1, encharca: 2.4, max: 60 },
      { id: 'chuva', modo: 'ar', f: 'salva', raio: 2.6, medida: 7, n: 11, joga: 'gota', atraso: .1, voa: 1.15, carga: .85, rec: .6, dano: 12, poca: 2.2, max: 60 },
      // Dentro do ácido
      { id: 'bote', modo: 'agua', f: 'arco', raio: 7.6, medida: 40, carga: .82, rec: 1.25, dano: 14, avanca: 1.5, max: 60 },
      { id: 'jato', modo: 'agua', f: 'arco', raio: 17, medida: 11, varre: 42, carga: 1.2, dura: 1.7, tique: .26, rec: .9, dano: 10, max: 60 },
      { id: 'mare', modo: 'agua', f: 'placa', placas: 2, raio: 9, centro: 1, carga: 1.95, rec: .8, dano: 17, roxo: 1, max: 60 },
      { id: 'baleia', modo: 'agua', f: 'alvo', raio: 5.4, baleia: 1, carga: 2.2, rec: 1.9, dano: 19, roxo: 1, max: 60 }]
  }
});

/* ───────── Andares: cada um fica embaixo do anterior ───────── */
const ANDARES = [
  { tema: 'terraco', aoi: 2, vida: 1, silaba: '0 m', guardiao: 'garras',
    nome: ['Terraços da Cachoeira', 'Waterfall Terraces'], frase: ['Os lampiões de éter apagaram no alto de Velaryn. Acenda dois para abrir a escada do penhasco.', 'High up in Velaryn the ether lamps have gone dark. Light two to open the cliff stair.'],
    mistura: { kob: 2, arpao: 4, band: 4.5, besta: 1, porta: 0, cria: 0 } },
  { tema: 'galeria', aoi: 2, vida: 1.35, silaba: '80 m', guardiao: 'comporta',
    nome: ['Galerias do Mercado Mudo', 'Silent Market Galleries'], frase: ['Embaixo da cidade ninguém compra em voz alta. Dois lampiões mostram onde fica a comporta.', 'Under the city nobody haggles out loud. Two lamps will show you the floodgate.'],
    mistura: { kob: 3, arpao: 2.6, band: 3.4, besta: .8, frasco: 1.5, porta: 1.8, cria: .9 } },
  { tema: 'esgoto', aoi: 1, vida: 1.6, silaba: '190 m', guardiao: 'dragao', chefe: 1,
    nome: ['Esgoto do Dragão', "The Dragon's Sewer"], frase: ['Todo cano de Velaryn termina aqui. Alguém fez ninho no fundo.', 'Every pipe in Velaryn ends here. Something has made its nest at the bottom.'],
    mistura: { kob: 5, frasco: 1.5, band: 1.5, porta: .5, cria: 1.1 } }
];

/* Esqueletos dos andares, no mesmo formato do Castelo Dobrado. */
const RECEITAS = [
  [
    { s: [[1, 0, 'entrada'], [1, 1, 'patio'], [0, 1, 'guarnicao'], [0, 2, 'tesouro'], [2, 1, 'resgate'], [2, 2, 'guarnicao'], [1, 2, 'escada']], l: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [1, 6]] },
    { s: [[0, 0, 'entrada'], [1, 0, 'guarnicao'], [2, 0, 'santuario'], [1, 1, 'patio'], [0, 1, 'resgate'], [2, 1, 'guarnicao'], [2, 2, 'tesouro'], [1, 2, 'escada']], l: [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5], [5, 6], [3, 7]] }
  ], [
    { s: [[1, 0, 'entrada'], [1, 1, 'patio'], [0, 1, 'guarnicao'], [0, 2, 'santuario'], [2, 1, 'tambores'], [2, 2, 'guarnicao'], [2, 0, 'tesouro'], [1, 2, 'escada']], l: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [4, 6], [1, 7]] },
    { s: [[0, 0, 'entrada'], [0, 1, 'guarnicao'], [1, 1, 'patio'], [1, 0, 'tesouro'], [2, 1, 'tambores'], [2, 2, 'guarnicao'], [0, 2, 'santuario'], [1, 2, 'escada']], l: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [1, 6], [2, 7]] }
  ], [
    { s: [[0, 0, 'entrada'], [0, 1, 'guarnicao'], [1, 1, 'santuario'], [1, 2, 'arena']], l: [[0, 1], [1, 2], [2, 3]], esp: 55 }
  ]
];

BT.EXPEDICOES.velaryn = {
  id: 'velaryn', nome: ['Entranhas de Velaryn', 'Depths of Velaryn'], curto: ['Velaryn', 'Velaryn'], cor: '5fd0c8',
  diz: ['Esta passagem só desce, meu bem. Começa com vista para a cachoeira e termina com cheiro de esgoto. Leve um lenço.', 'This one only goes down, dear. It starts with a view of the falls and ends with the smell of a sewer. Bring a handkerchief.'],
  andares: ANDARES, receitas: RECEITAS, regua: { ko: 1500, tempo: 575, dano: 600 }, desce: 1,
  // A arena do dragão: raio menor, canais de ácido em cruz e quem aguenta sair de dentro deles.
  raio: { arena: 22.5 }, cruz: { w: 2.35, c: 5.7, h: .74, y: .36, mistura: { kob: 6, frasco: 1.5, cria: .7 } }, quebra: ['caixote', 'tonel'], tropa: { entrada: [18, 18, 14], guarnicao: [105, 118, 96] },
  papel: { enxame: 'kob', linha: 'arpao', corpo: 'band', muro: 'porta', bruto: 'cria', aliado: 'sete', amigo: 'brega', nome: 'Brega', hpAmigo: 340 },
  elenco: ['kob', 'frasco', 'band', 'arpao', 'besta', 'porta', 'cria', 'sete', 'brega', 'corrente', 'telhados', 'barril', 'garras', 'borbulha', 'comporta', 'ralo', 'dragao', 'dragao2'],
  retratos: ['brega', 'sete', 'corrente', 'telhados', 'barril', 'garras', 'borbulha', 'comporta', 'ralo', 'dragao'],
  // Cada ida mostra os quatro oficiais: dois lá em cima, o que sobrou e o alquimista embaixo.
  oficiais(semente, andar) { const S = new BT.Sorte(semente * 613 + 29), l = S.baralha(['corrente', 'telhados', 'barril']); return andar === 0 ? l.slice(0, 2) : andar === 1 ? S.baralha([l[2], 'borbulha']) : ['ralo']; },
  missoes: {
    contagem: { nome: ['Abrir caminho', 'Clear a Path'], texto: ['Derrube {n} em {t} s', 'Knock down {n} in {t} s'] },
    resgate: { nome: ['Brega cercada', 'Brega Surrounded'], texto: ['Limpe a sala antes que ela caia', 'Clear the room before she falls'] },
    tambores: { nome: ['Bombas de ácido', 'Acid Pumps'], texto: ['Quebre as 3 bombas', 'Smash the 3 pumps'] },
    mensageiro: { nome: ['O kobold fujão', 'The Runaway Kobold'], texto: ['Pegue antes que ele chame reforço', 'Catch him before he calls for help'] }
  },
  salas: {
    entrada: [['Mirante da Cachoeira', 'Waterfall Lookout'], ['Boca das galerias', 'Gallery Mouth'], ['Grade do esgoto', 'Sewer Grate']], patio: [['Praça dos Véus', 'Square of Veils'], ['Salão do Mercado Mudo', 'Silent Market Hall']],
    guarnicao: [['Terraço do lampião', 'Lamp Terrace'], ['Galeria do lampião', 'Lamp Gallery'], ['Toca dos kobolds', 'Kobold Den']], tesouro: [['Depósito da guarda', 'Guard Storehouse'], ['Esconderijo dos bandidos', 'Bandit Stash']],
    santuario: [['Fonte do terraço', 'Terrace Fountain'], ['Nascente quieta', 'Quiet Spring'], ['Cano de água limpa', 'Clean Water Main']], resgate: [['Posto cercado', 'Surrounded Post']], tambores: [['Casa das bombas', 'Pump House']],
    escada: [['Escada do penhasco', 'Cliff Stair'], ['Comporta velha', 'Old Floodgate']], arena: [['Ninho do Dragão', "Dragon's Nest"]]
  },
  textos: {
    restam: ['{n} no caminho', '{n} in the way'], aoi: ['Acenda os lampiões de éter: {n} de {t}', 'Light the ether lamps: {n} of {t}'], suba: ['O portão abriu. Desça a escada.', 'The gate is open. Take the stairs down.'], entre: ['Siga até o fundo do esgoto', 'Go on to the bottom of the sewer'],
    sair: ['Pule na abertura', 'Jump into the opening'], chefe: ['Derrote o Dragão Negro', 'Defeat the Black Dragon'], velaN: ['Lampião aceso: {n} de {t}', 'Lamp lit: {n} of {t}'], paz: ['A água daqui clareou', 'The water here runs clear'], abriu: ['A descida abriu', 'The way down is open'],
    perdeu: ['O ácido subiu', 'The acid rose'],
    venceu: ['A água voltou a correr limpa', 'The water runs clean again'], nome: ['O dragão fugiu por um ralo mais fundo. Lá em cima, Velaryn acordou sem saber de nada.', 'The dragon fled down a deeper drain. Up above, Velaryn woke up none the wiser.']
  },
  limpa: 1, // quando o chefe cai, a água limpa varre a sala antes do resultado
  falas: {
    resgate: { quem: ['Brega, capitã das Sete Portas', 'Brega, captain of the Seven Gates'], txt: ['Aqui, ocê! Num dexa essa corja fechá a porta ni mim!', "Oi, you! Don't let this lot shut the gate on me!"] },
    reforco: { quem: ['Guarda das Sete Portas', 'Seven Gates Guard'], txt: ['Porta aberta, passagem livre. Vai na frente que a gente segura!', "Gate's open, way's clear. Go on ahead, we'll hold them!"] },
    limpa: { quem: ['Guarda das Sete Portas', 'Seven Gates Guard'], txt: ['Tá ouvindo? É água limpa correndo. Hoje a cidade inteira bebe!', "Hear that? That's clean water. The whole city drinks tonight!"] },
    limpaAmiga: { quem: ['Brega, capitã das Sete Portas', 'Brega, captain of the Seven Gates'], txt: ['Óia a água, óia! Tá crareano tudo! Ocê conseguiu!', "Oi, look at the water! It's runnin' clear! You only went an' did it!"] }
  }
};
})(typeof window !== 'undefined' ? window : globalThis);
