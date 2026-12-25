// Telas: tudo que fica por cima da luta. Placar, mapa, avisos, falas, cartas de bênção e menus do Nexus.
// Só lê a batalha e chama o jogo de volta quando alguém aperta um botão.
(function (G) {
'use strict';
const BT = G.BT, { lim, volta } = BT, t = BT.T, PI = Math.PI, TAU = PI * 2, D = document;
const cria = (tag, cls, pai, html) => { const e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (pai) pai.appendChild(e); return e; };
const relogio = s => { s = Math.max(0, s | 0); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };
const mil = n => Math.round(n).toLocaleString(BT.lingua ? 'en-US' : 'pt-BR');

/* ───────── Ícones: desenhados aqui, em 48 × 48 ───────── */
const CH = 'fill="currentColor" stroke="none"', p = (d, o) => `<path d="${d}" ${o || ''}/>`, gr = a => a * 180 / PI, roda = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / n * TAU)).join('');
const lam = (x, y, a, l, w) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})" d="M0 ${-l}L${w} ${-l * .25}L0 ${l * .55}L${-w} ${-l * .25}Z" ${CH}/>`, bola = (x, y, r, o) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" ${o == null ? CH : o}/>`;
const espiral = () => { let d = ''; for (let i = 0; i <= 44; i++) { const a = i / 44 * TAU * 2.1, r = 3 + i * .37; d += (i ? 'L' : 'M') + (24 + Math.sin(a) * r).toFixed(1) + ' ' + (24 - Math.cos(a) * r).toFixed(1); } return p(d); };
const FOGO = 'M24 3c2 9 13 14 13 26a13 14 0 0 1-26 0c0-6 4-9 5-15 3 2 5 5 5 9 3-5 5-12 3-20Z', LUA = 'M31 5a20 20 0 1 0 0 38a17 19 0 0 1 0-38Z';
const ICO = {
  corte: p('M4 41C20 37 37 25 44 4C46 26 30 45 4 41Z', CH) + p('M9 27c0-6 6-8 5-15 5 3 7 8 5 13'), giro: espiral() + lam(41, 24, 180, 9, 4), salto: bola(31, 32, 10) + p('M5 5L20 20M17 4L27 16M4 17L16 27'),
  gancho: p('M5 43L29 19') + p('M29 19C24 6 42 2 43 14c0 8-8 10-12 6', '') + lam(8, 40, 225, 7, 3), revoada: [[7, 31], [16, 20], [24, 34], [32, 18], [41, 29]].map(([x, y]) => lam(x, y, 180, 13, 3.6)).join(''), orbitais: bola(24, 24, 5) + roda(5, (i, a) => lam(24 + 16 * Math.sin(a), 24 - 16 * Math.cos(a), gr(a) + 90, 9, 3.3)),
  passo: p('M4 14H22M8 24H30M4 34H22') + p('M28 9L44 24L28 39'), fumaca: bola(16, 30, 10) + bola(32, 29, 11) + bola(24, 18, 10) + bola(40, 14, 3) + bola(8, 14, 2.4), leque: [-54, -36, -18, 0, 18, 36, 54].map(a => lam(24 + 27 * Math.sin(a * PI / 180), 43 - 27 * Math.cos(a * PI / 180), a, 10, 2.8)).join('') + bola(24, 42, 3),
  lamina: p('M24 1L30 10V32H18V10Z', CH) + p('M11 33H37M24 33V46'), sentenca: roda(7, (i, a) => bola(24 + 18 * Math.sin(a), 24 - 18 * Math.cos(a), 3.4, 'fill="none"')) + lam(24, 22, 180, 11, 4), cortes: p('M5 41L43 7M3 21L45 27M12 5L37 44M31 3L17 45'),
  brasa: p(FOGO, CH), rastro: `<g transform="translate(-6 8) scale(.8)">${p(FOGO, CH)}</g>` + p('M30 14H44M34 24H45M30 34H44'), lua: p(LUA, CH) + p('M6 44L43 5', 'stroke="#fff" stroke-opacity=".9"'), raio: p('M29 2L9 27H21L17 46L39 19H26Z', CH), petala: roda(5, (i, a) => `<ellipse transform="translate(24 24) rotate(${gr(a)}) translate(0 -12)" rx="6" ry="9.5" ${CH}/>`),
  sede: p('M24 3C33 16 38 22 38 31a14 13 0 0 1-28 0c0-9 5-15 14-28Z') + `<g transform="translate(12 20) scale(.5)">${p(FOGO, CH)}</g>`, seiva: p('M7 41C5 18 20 6 43 5C43 29 30 43 7 41Z', CH) + p('M7 41L30 18', 'stroke="#1c1838"'), espelho: p('M24 3L43 24L24 45L5 24Z') + p('M24 13L34 24L24 35Z', CH), vento: p('M4 17H29c9 0 8-12 0-11M4 27H39c8 0 8 12-1 12M4 37H20'),
  pesada: p('M9 6H39V21H9Z', CH) + p('M24 21V45', 'stroke-width="6"'), estandarte: p('M11 3V46') + p('M12 6H41L33 16L41 27H12Z', CH), duas: `<g transform="translate(-7 2) scale(.8)">${p(LUA, CH)}</g><g transform="translate(13 12) scale(.72)">${p(LUA, CH)}</g>`, gelo: roda(6, (i, a) => `<g transform="translate(24 24) rotate(${gr(a)})">${p('M0 0V-20M-5-17L0-12L5-17')}</g>`), pressa: p('M8 9L22 24L8 39M24 9L38 24L24 39'),
  vida: p('M24 43C6 30 4 20 6 14C9 5 20 5 24 14C28 5 39 5 42 14C44 20 42 30 24 43Z', CH), fio: p('M7 41L37 11L42 4L35 9L5 39Z', CH) + p('M7 29L19 41'), chama: p(FOGO), folego: p('M8 33c10 2 12-14 24-14 6 0 9 4 9 8 0 7-8 10-14 9M6 41H30'), bencao: p('M20 20H28V44H20Z', CH) + p('M24 16c-6-5 0-8 0-13 3 5 6 8 0 13Z', CH), volta: p('M10 27a14 14 0 1 0 5-13') + p('M6 9L15 14L10 23'),
  jeito: p('M7 29a18 18 0 1 0 4-17') + p('M4 6L11 12L6 21') + `<g transform="translate(14.5 16) scale(.42)">${p('M24 43C6 30 4 20 6 14C9 5 20 5 24 14C28 5 39 5 42 14C44 20 42 30 24 43Z', CH)}</g>`, raposa: p('M5 4L17 14H31L43 4L41 27L24 45L7 27Z', CH) + p('M13 23L20 27M35 23L28 27', 'stroke="#1c1838"'), sopro: p('M4 24C13 11 25 6 44 4C36 11 36 16 45 18C35 20 35 28 45 30C36 32 36 38 44 44C25 42 13 37 4 24Z', CH),
  planar: p('M17 2H31V35H17Z', CH) + p('M24 32c11 0 19 3 19 6.500s-8 6.500-19 6.500S5 42 5 38.500 13 32 24 32Z') + p('M9 8V20M39 8V20'), noite: p('M24 16L20 8L17 16C11 12 5 13 1 19C8 19 10 23 11 29C15 26 18 27 20 31L24 40L28 31C30 27 33 26 37 29C38 23 40 19 47 19C43 13 37 12 31 16L28 8Z', CH), grito: p('M4 16L17 11V37L4 32Z', CH) + p('M24 17c4 5 4 9 0 14M31 11c7 9 7 17 0 26M38 5c10 12 10 26 0 38'),
  luar: `<g transform="translate(5 -3) scale(.8)">${p(LUA, CH)}</g>` + p('M4 39H32M14 45H44M37 31H45'), pedra: p('M2 43L18 9L26 25L32 15L46 43Z', CH) + p('M18 24V37M18 30L24 26', 'stroke="#1c1838"'), chifre: p('M5 3C2 20 9 30 19 31H29C39 30 46 20 43 3C39 13 35 18 29 18H19C13 18 9 13 5 3Z', CH) + p('M17 36L24 45L31 36'),
  asas: p('M24 44C22 29 13 24 2 24C4 11 15 5 24 17C33 5 44 11 46 24C35 24 26 29 24 44Z', CH) + p('M10 21C15 20 19 22 21 26M38 21C33 20 29 22 27 26', 'stroke="#1c1838" stroke-width="2.4"'), sucata: bola(19, 30, 14) + p('M29 19L34 13C37 9 42 11 42 16') + p('M42 3V7M47 11H45M36 5L38 8', 'stroke-width="2.8"'),
  ambar: p('M24 2L41 17L34 40L24 46L14 40L7 17Z', CH) + p('M7 17H41M24 2L17 17L24 46L31 17L24 2', 'stroke="#1c1838" stroke-width="2.2"'), vela: p('M16 23H32V46H16Z', CH) + p('M24 19c-8-6 0-10 0-17 4 7 8 11 0 17Z', CH), cera: p('M24 3L30 17L45 18L33.500 28L37 43L24 35L11 43L14.500 28L3 18L18 17Z', CH), cadeado: p('M9 21H39V45H9Z', CH) + p('M15 21V14a9 9 0 0 1 18 0V21'), cheia: p('M17 6H6V17M31 6H42V17M17 42H6V31M31 42H42V31'),
  // As três formas de arma, para dizer de que classe ela é.
  campeao: `<g transform="rotate(42 24 24)">${p('M24 -3L31 7V30H17V7Z', CH) + p('M11 31.500H37M24 33V47', 'stroke-width="4.4"')}</g>`, cavaleiro: p('M7 45L35 12', 'stroke-width="4.4"') + p('M24 13C33 5 45 11 45 25C39 22 34 22 29 25Z', CH) + p('M33 14L42 2L37 15Z', CH), sombra: [-1, 1].map(s => `<g transform="translate(${24 + s * 1.500} 25) rotate(${s * 38})">${p('M0 -23L5 -13V6H-5V-13Z', CH) + p('M-8 7.500H8M0 9V19', 'stroke-width="4"')}</g>`).join(''),
  toco: p('M14 25H34V41H14Z', CH) + p('M3 43H45', 'stroke-width="5"') + p('M24 25V17C24 13 29 12 28 7'), resina: p('M7 17C9 7 20 3 30 6C40 9 44 17 41 24C39 28 36 28 36 33V39a3.500 3.500 0 0 1-7 0V35C29 31 25 31 24 34V42a3.500 3.500 0 0 1-7 0V35C17 30 6 27 7 17Z', CH) + p('M15 16C17 12 22 11 26 12', 'stroke="#1c1838"'),
  gota: p('M24 3C33 16 40 23 40 31a16 14.500 0 0 1-32 0C8 23 15 16 24 3Z', CH) + p('M16 32c1 4 4 7 8 7', 'stroke="#1c1838"'), descida: p('M4 9H15V20H26V31H37V43') + p('M35 5V20M28 14L35 21L42 14'), garra: p('M13 4C8 18 9 31 16 44M26 3C21 17 22 31 29 45M38 5C34 17 35 29 41 41', 'stroke-width="5.5"'),
  lampiao: p('M16 13H32L36 21V37H12V21Z') + p('M19 9a5 5 0 0 1 10 0M9 43H39') + p('M24 34c-6-4 0-7 0-12 3 5 6 8 0 12Z', CH),
  lasca: p('M14 4L34 9L43 27L27 45L18 32L5 25Z', CH) + p('M14 4L22 22L43 27M22 22L18 32', 'stroke="#1c1838" stroke-width="2.6"'), dobrado: p('M4 15L29 4L44 13L19 24Z', CH) + p('M4 25L19 34L44 23M4 35L19 44L44 33'), pavio3: p('M17 46C35 39 13 32 31 23M31 46C13 39 35 32 17 23', 'stroke-width="5"') + p('M24 21c-9-6 0-11 0-18 5 7 9 12 0 18Z', CH)
};
BT.icone = (k, c) => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${c ? ` class="${c}"` : ''}>${ICO[k] || ''}</svg>`;

/* ───────── Textos ───────── */
const X = {
  sala: { entrada: [['Portão da frente', 'Front Gate'], ['Vestíbulo', 'Vestibule'], ['Beiral', 'Eaves']], patio: [['Pátio grande', 'Great Court'], ['Salão grande', 'Great Hall']], guarnicao: [['Guarnição da Vela Aoi', 'Aoi Candle Garrison']], tesouro: [['Depósito', 'Storehouse'], ['Sala dos baús', 'Chest Room']], santuario: [['Fonte quieta', 'Quiet Spring']], resgate: [['Pátio cercado', 'Surrounded Court'], ['Salão cercado', 'Surrounded Hall']], tambores: [['Sala dos tambores', 'Drum Hall']], escada: [['Escadaria', 'Stairway']], arena: [['Coroa do castelo', 'Crown of the Castle']] },
  guarda: ['Guarda da sala', 'Room guard'], restam: ['{n} cascas', '{n} husks'], of: ['O oficial ainda está de pé', 'The officer still stands'], livre: ['Sala tomada', 'Room taken'],
  aoi: ['Acenda as Velas Aoi: {n} de {t}', 'Light the Aoi Candles: {n} of {t}'], suba: ['O portão abriu. Suba a escadaria.', 'The gate is open. Climb the stairway.'], entre: ['Siga até a coroa do castelo', 'Go on to the crown of the castle'], sair: ['Atravesse o torii', 'Step through the torii'], chefe: ['Derrote o Senhor Sem Nome', 'Defeat the Nameless Lord'], cerco: ['Tome a sala', 'Take the room'], fonte: ['Beba da fonte', 'Drink from the spring'],
  seguidos: ['seguidos', 'in a row'], ko: ['K.O.', 'K.O.'],
  tomada: ['Sala tomada', 'Room taken'], velaN: ['A Vela Aoi acendeu: {n} de {t}', 'The Aoi Candle is lit: {n} of {t}'], paz: ['A bruma saiu daqui', 'The mist has left this place'], abriu: ['O portão da escadaria abriu', 'The stairway gate is open'], caiu: ['{n} caiu', '{n} has fallen'], feita: ['Feito', 'Done'], falhou: ['Não deu tempo', 'Too late'], reforco: ['As Penas Brancas chegaram', 'The White Feathers have come'], voltou: ['A fogueira puxou você de volta', 'The bonfire pulled you back'],
  escolha: ['Escolha uma bênção', 'Choose a blessing'], vale: ['Vale até o fim da expedição.', 'It lasts until the expedition ends.'],
  pausa: ['Pausa', 'Paused'], continua: ['Continuar', 'Resume'], desiste: ['Voltar ao Nexus', 'Return to the Nexus'], som: ['Efeitos', 'Effects'], musica: ['Música', 'Music'], sens: ['Câmera', 'Camera'], lingua: ['English', 'Português'], teclas: ['Comandos', 'Controls'], qual: ['Imagem', 'Graphics'], qs: [['Leve', 'Média', 'Alta'], ['Light', 'Medium', 'High']],
  entrar: ['Entrar no Nexus', 'Enter the Nexus'], direto: ['Ir direto para a luta', 'Jump straight into a fight'], assistir: ['Ver o robô jogar', 'Watch the robot play'], conceito: ['Conceito jogável. Os bonecos são provisórios.', 'Playable concept. The characters are placeholders.'],
  robo: ['O robô está jogando. Aperte uma tecla para assumir.', 'The robot is playing. Press any key to take over.'], roboT: ['O robô está jogando. Toque na tela para assumir.', 'The robot is playing. Tap the screen to take over.'], falar: ['Falar com {n}', 'Talk to {n}'], portal: ['Portal: {n}', 'Portal: {n}'], fechado: ['{n}: portal ainda fechado', '{n}: portal still sealed'],
  fechar: ['Fechar', 'Close'], comprar: ['Acender por {n}', 'Light it for {n}'], cheio: ['No máximo', 'Maxed out'], falta: ['Faltam {n}', '{n} short'], brasas: ['Brasas', 'Embers'], usar: ['Lutar com esta classe', 'Fight with this class'], usando: ['Você está com esta classe', 'This is your class'],
  vida: ['Vida', 'Health'], dano: ['Dano', 'Damage'], alcance: ['Alcance', 'Reach'], veloz: ['Velocidade', 'Speed'], partir: ['Partir', 'Set out'], densa: ['Densidade da bruma', 'Mist density'], atalho: ['Para testar, comece direto em', 'For testing, start straight at'], andarN: ['Andar {n}', 'Floor {n}'], oChefe: ['Chefe', 'Boss'],
  golpes: ['Golpes de {n}', "{n}'s moves"], quando: [['Forte sozinho', 'Depois de 1 golpe', 'Depois de 2', 'Depois de 3', 'Depois de 4'], ['Strong alone', 'After 1 hit', 'After 2', 'After 3', 'After 4']], feitos: ['Seus feitos', 'Your deeds'], idas: ['Expedições', 'Expeditions'], vits: ['Vitórias', 'Victories'], kos: ['Inimigos derrubados', 'Foes felled'], nenhum: ['Nenhuma nota ainda', 'No rank yet'],
  venceu: ['O castelo se desdobrou', 'The castle has unfolded'], perdeu: ['A bruma fechou', 'The mist closed in'], tempo: ['Tempo', 'Time'], sofrido: ['Dano sofrido', 'Damage taken'], missoes: ['Missões', 'Missions'], cadeia: ['Maior sequência', 'Best chain'], deNovo: ['Tentar de novo', 'Try again'], ganhou: ['Brasas ganhas', 'Embers earned'], nome: ['Ele lembrou o próprio nome: Kageri.', 'He remembered his own name: Kageri.'], quase: ['As Brasas voltam com você. A fogueira faz bom uso delas.', 'The Embers come back with you. The bonfire will put them to good use.'],
  altar: ['Altar das Velas', 'Candle Altar'], ambar: ['Âmbar', 'Amber'],
  fique: ['Fique nas plataformas', 'Stay on the platforms'], fiqueT: ['O ácido queima. A esquiva cruza o canal sem dano.', 'The acid burns. A dodge crosses the channel unharmed.'], apareR: ['Apare quando ele chegar: o dragão cai.', 'Parry as he reaches you: the dragon falls.'],
  corroido: ['Corroído', 'Corroded'], corroiT: ['Você leva mais dano por 3 segundos. Saia da poça.', 'You take more damage for 3 seconds. Step out of the puddle.'], nova: ['Expedição nova', 'New expedition'], subir: ['Subir o Castelo Dobrado', 'Climb the Folded Castle'], descerV: ['Descer em Velaryn', 'Descend into Velaryn'], notas: ['Melhores notas', 'Best ranks']
};
const f = (x, o) => t(x).replace(/\{(\w)\}/g, (_, k) => o[k]);
BT.UI = { cria, mil, f, relogio };
const TECLAS = [[['W A S D', 'W A S D'], ['Andar', 'Move']], [['Mouse', 'Mouse'], ['Olhar em volta', 'Look around']], [['Clique esquerdo', 'Left click'], ['Sequência de golpes; pode segurar', 'Combo string; you can hold it']], [['Clique direito', 'Right click'], ['Golpe forte; muda conforme a sequência', 'Strong attack; changes with the combo step']], [['Q ou Shift', 'Q or Shift'], ['Esquiva', 'Dodge']], [['E', 'E'], ['Guarda; na hora certa, apara', 'Guard; time it to parry']], [['1  2  3', '1  2  3'], ['Técnicas', 'Techniques']], [['4 ou R', '4 or R'], ['Especial, com a Chama cheia', 'Special, when the Flame is full']], [['X ou 5', 'X or 5'], ['Habilidade do seu povo', "Your people's ability"]], [['Espaço', 'Space'], ['Pular; golpe no ar cai com força', 'Jump; attack in the air to slam down']], [['Tab', 'Tab'], ['Prender a mira', 'Lock on']], [['F', 'F'], ['Conversar e usar portais', 'Talk and use portals']], [['Esc ou P', 'Esc or P'], ['Pausa', 'Pause']], [['F11', 'F11'], ['Tela cheia', 'Full screen']]];
const GENTE = {
  fogueira: { q: ['Lobo', 'Wolf'], s: ['Guardião da fogueira', 'Keeper of the bonfire'], f: ['Senta um pouco, filhote. O fogo guarda o que você traz de volta.', 'Sit a while, pup. The fire keeps whatever you bring back.'] },
  arsenal: { q: ['Sorna', 'Sorna'], s: ['Ferreira', 'Smith'], f: ['Ocê de novo? Pega a que combina cocê. E num me risca o balcão.', "You again? Take the one wot suits ya. An' don't scratch me bench."] },
  expedicao: { q: ['Tabatha', 'Tabatha'], s: ['Guardiã da passagem', 'Keeper of the crossing'], f: ['Já anotei seu nome no livro, meu bem. A vela fica acesa até você voltar, então não me faça gastar cera à toa.', "Your name is in my book, dear. The candle stays lit till you're back, so don't make me waste good wax."] },
  feitos: { q: ['Bardo da Roda', 'Bard of the Wheel'], s: ['Contador de feitos', 'Teller of deeds'], f: ['Quem volta da bruma me deve uma história; eu guardo em canção e devolvo em memória.', 'Come back from the mist and you owe me a tale; I sing how you stood when the others turned pale.'] },
  velas: { q: ['Elfa do Caminho', 'Elf of the Path'], s: ['Guia do Altar das Velas', 'Guide of the Candle Altar'], f: ['', ''] }
};
BT.GENTE = GENTE;
BT.TEXTO = X;

/* ───────── Telas ───────── */
BT.Telas = class {
  constructor(raiz, jogo) {
    this.j = jogo; this.r = raiz; this.ex = BT.EXPEDICOES.tsunari; this.c = {}; this.fila = []; this.falas = []; this.ft = 0; this.flt = 0; this.rt = {}; this.nq = 0;
    this.lousa = cria('canvas', 'lousa', raiz); this.x = this.lousa.getContext('2d');
    this.hud = cria('div', 'hud', raiz, `
      <section class="lugar"><p class="andar"></p><h2></h2><p class="meta"></p><div class="guarda"><i></i></div><ul class="mis"></ul></section>
      <section class="ofi" hidden><canvas width="144" height="144"></canvas><div><p></p><h3></h3><div class="vida"><u></u><i></i></div><div class="post"><i></i></div></div></section>
      <section class="norte"><canvas class="mapa" width="400" height="400"></canvas><p><span class="tp">0:00</span><span class="am">${BT.icone('ambar')}<b>0</b></span><span class="br">${BT.icone('brasa')}<b>0</b></span></p></section>
      <section class="heroi"><div class="anel"><canvas width="192" height="192"></canvas><svg viewBox="0 0 120 120"><circle class="f0" cx="60" cy="60" r="54"/><circle class="f1" cx="60" cy="60" r="54" pathLength="100"/><circle class="f2" cx="60" cy="60" r="54" pathLength="100"/></svg></div><div class="vt"><em class="corr"></em><div class="vida"><u></u><i></i></div><p><b>0</b><span></span></p><div class="folego"></div></div></section>
      <section class="tecs"></section>
      <section class="ko"><div class="cad"><b>0</b><span></span><i></i></div><div class="tot"><b>0</b><span>撃破</span></div></section>`);
    this.camadas = cria('div', 'camadas', raiz, '<div class="cine"></div><div class="apres" hidden></div><div class="faixa" hidden></div><div class="fala" hidden></div><div class="dica" hidden></div><div class="aviso" hidden></div>');
    this.menu = cria('div', 'menu', raiz); this.menu.hidden = true; this.pano = cria('div', 'carga', raiz); this.pano.hidden = true;
    const q = s => raiz.querySelector(s); this.e = { andar: q('.andar'), sala: q('.lugar h2'), meta: q('.meta'), guarda: q('.guarda'), mis: q('.mis'), ofi: q('.ofi'), ofiC: q('.ofi canvas'), ofiE: q('.ofi p'), ofiN: q('.ofi h3'), ofiV: q('.ofi .vida'), ofiP: q('.ofi .post'), mapa: q('.mapa'), tp: q('.tp'), br: q('.br b'), am: q('.am b'), her: q('.heroi'), herC: q('.heroi canvas'), f1: q('.f1'), f2: q('.f2'), hv: q('.heroi .vida'), hn: q('.vt b'), hm: q('.vt p span'), fol: q('.folego'), tecs: q('.tecs'), ko: q('.ko'), cad: q('.cad'), cadN: q('.cad b'), cadT: q('.cad span'), cadB: q('.cad i'), tot: q('.tot'), totN: q('.tot b'), totT: q('.tot span'), corr: q('.corr'), cine: q('.cine'), apres: q('.apres'), faixa: q('.faixa'), fala: q('.fala'), dica: q('.dica'), aviso: q('.aviso') };
    this.mx = this.e.mapa.getContext('2d');
  }
  // Só mexe na página quando o valor muda.
  p(k, v, f_) { if (this.c[k] === v) return; this.c[k] = v; f_(v); }
  tam(w, h) { const d = Math.min(G.devicePixelRatio || 1, 2); this.w = w; this.h = h; this.d = d; this.lousa.width = w * d; this.lousa.height = h * d; D.documentElement.style.fontSize = (16 * lim(Math.min(w / 1240, h / 720), .86, 1.5)).toFixed(2) + 'px'; }
  zera() { this.c = {}; this.fila = []; this.falas = []; this.ft = this.flt = 0; for (const k of ['apres', 'faixa', 'fala', 'dica', 'aviso']) this.e[k].hidden = true; this.e.cine.classList.remove('on'); this.e.ofi.hidden = true; this.e.mis.innerHTML = ''; this.ini = null; this.x.clearRect(0, 0, 9999, 9999); this.obj = null; }
  foto(cv, k) { const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); const r = this.rt[k]; if (r) g.drawImage(r, 0, 0, cv.width, cv.height); }
  // Frase do placar: a expedição pode ter a dela. O ideograma só existe em Tsunari; nos outros lugares entra um desenho.
  tx(k) { const T = this.ex.textos; return T && T[k] || X[k]; }
  kj(k, ic) { return this.ex.kj ? k : BT.icone(ic); }
  // Prepara o placar para quem está jogando.
  veste(run) {
    const ex = this.ex = BT.EXPEDICOES[run.exp] || BT.EXPEDICOES.tsunari; this.r.classList.toggle('oeste', !ex.kj); this.e.totT.textContent = ex.kj ? '撃破' : t(X.ko);
    const H = BT.HEROIS[run.heroi]; this.H = H; this.zera(); this.hud.style.setProperty('--her', '#' + H.cor); this.hud.style.setProperty('--her2', '#' + H.cor2); this.r.style.setProperty('--her', '#' + H.cor); this.foto(this.e.herC, this.rosto(run.heroi, run.povo)); const V = BT.POVOS[run.povo] || BT.POVOS.humano;
    this.e.tecs.innerHTML = H.tec.map((q, i) => `<div class="slot"><div>${BT.icone(q.id)}<i></i></div><kbd>${i + 1}</kbd></div>`).join('') + `<div class="slot esp"><div>${BT.icone(H.esp.id)}<i></i></div><kbd>${this.j.toque ? '' : '4'}</kbd></div><div class="slot pov" style="--pv:#${V.cor}"><div>${BT.icone(V.hab.id)}<i></i></div><kbd>${this.j.toque ? '' : 'X'}</kbd></div>`; this.sl = [...this.e.tecs.children]; this.e.cadT.textContent = t(X.seguidos);
  }

  // Retratos de povo e de arma nascem na primeira vez que aparecem e ficam guardados.
  garante(L) { const F = L.filter(q => !this.rt[q.k]); if (!F.length) return; const R = this.j.pal.retratos(F); let r = R.next(); while (!r.done) r = R.next(); Object.assign(this.rt, r.value); }
  rosto(heroi, povo) { if (!povo || povo === 'humano') return heroi; const k = 'povo:' + povo + '|' + heroi; this.garante([{ k, tipo: heroi, povo }]); return k; }

  /* ───────── Placar, a cada quadro ───────── */
  quadro(dt, b, cam) {
    this.nq++; const run = b.run, h = b.her, E = this.e, P = b.P, s = P.salas[b.salaAtual];
    this.p('nx', b.nexus, v => this.hud.classList.toggle('nexus', v));
    const vd = Math.max(0, h.hp / h.max); this.p('hp', Math.ceil(h.hp) + '/' + h.max, () => { E.hv.style.setProperty('--v', vd); E.hn.textContent = Math.max(0, Math.ceil(h.hp)); E.hm.textContent = ' / ' + h.max; E.her.classList.toggle('mal', vd < .3); });
    this.p('co', h.corro > 0, v => { E.her.classList.toggle('corro', v); E.corr.textContent = v ? t(X.corroido) : ''; });
    this.p('ch', Math.round(run.chama), v => { E.f1.style.strokeDashoffset = 100 - lim(v, 0, 100); E.f2.style.strokeDashoffset = 100 - lim(v - 100, 0, 100); E.her.classList.toggle('cheia', v >= 100); this.sl[3].classList.toggle('pronta', v >= 100); this.sl[3].style.setProperty('--c', 1 - lim(v / 100, 0, 1)); });
    const mc = 2 + (run.bencaos.vento ? 1 : 0); this.p('fo', h.cargas + '/' + mc, () => { E.fol.innerHTML = Array.from({ length: mc }, (_, i) => `<i class="${i < h.cargas ? 'on' : ''}"></i>`).join(''); });
    for (let i = 0; i < 3; i++) { const c = h.cds[i], cd = this.H.tec[i].cd; this.p('t' + i, Math.ceil(c * 10), v => { this.sl[i].style.setProperty('--c', c > 0 ? c / cd : 0); this.sl[i].classList.toggle('pronta', v <= 0); }); }
    if (this.sl[4]) { const cd = b.hab.cd; this.p('t4', Math.ceil(h.cdP * 10), v => { this.sl[4].style.setProperty('--c', v > 0 ? h.cdP / cd : 0); this.sl[4].classList.toggle('pronta', v <= 0); }); this.p('pvA', h.furia > 0 || h.pedraT > 0, v => this.sl[4].classList.toggle('ativa', v)); }
    this.p('br', run.brasas + (b.nexus ? this.j.pf.brasas : 0), v => { E.br.textContent = mil(v); });
    this.p('amV', !!b.nexus, v => { E.am.parentElement.hidden = !v; }); if (b.nexus) this.p('am', this.j.pf.ambar, v => { E.am.textContent = mil(v); });
    if (!b.nexus) {
      this.p('tp', run.tempo | 0, v => { E.tp.textContent = relogio(v); }); this.p('ko', run.ko, v => { E.totN.textContent = mil(v); E.tot.classList.remove('bate'); void E.tot.offsetWidth; E.tot.classList.add('bate'); });
      const cd = b.cadeia > 4; this.p('cdv', cd, v => E.cad.classList.toggle('on', v)); if (cd) { this.p('cd', b.cadeia, v => { E.cadN.textContent = v; }); E.cadB.style.transform = 'scaleX(' + lim(b.cadeiaT / 2.2, 0, 1).toFixed(2) + ')'; }
      if (this.nq % 5 === 0) { this.lugar(b, s); this.oficial(b, s); this.missoes(b); } if (this.nq % 3 === 0) this.mapa(b);
    }
    this.lousaQ(dt, b, cam); this.tempos(dt);
  }
  lugar(b, s) {
    if (!s) return; const E = this.e, a = b.P.andar, N = (b.ex.salas || X.sala)[s.tipo], tx = k => this.tx(k); this.p('an', a, () => { E.andar.textContent = t(b.cfg.nome); }); this.p('sl', s.id, () => { E.sala.textContent = t(N[a] || N[0]); });
    const L = s.estado === 'luta', falta = L ? Math.max(0, s.tropa - s.nasc) + (s.vivos || 0) : 0, of = s.ofi && s.ofi.vivo; this.p('gd', L && s.tipo !== 'arena', v => { E.guarda.hidden = !v; }); if (L) this.p('gv', Math.round((s.oficial && of ? .02 : falta / Math.max(1, s.tropa)) * 100), v => E.guarda.style.setProperty('--v', v / 100));
    const ac = b.acesas, pr = b.cfg.aoi; let m; if (L) m = s.tipo === 'arena' ? t(tx('chefe')) : of ? t(X.of) : t(X.guarda) + ': ' + f(tx('restam'), { n: falta }); else if (s.saida && s.estado === 'livre') m = t(tx('sair')); else if (s.tipo === 'santuario' && !s.usada) m = t(X.fonte); else m = ac < pr ? f(tx('aoi'), { n: ac, t: pr }) : t(tx(b.cfg.chefe ? 'entre' : 'suba')); this.p('mt', m, v => { E.meta.textContent = v; });
  }
  oficial(b, s) {
    const E = this.e, h = b.her; let o = s && s.ofi && s.ofi.vivo ? s.ofi : null; if (h.trava && h.trava.of && h.trava.vivo) o = h.trava; const v = o && o.est !== 'entra'; this.p('ov', v ? o.id : 0, k => { E.ofi.hidden = !k; if (k) { E.ofiN.textContent = t(o.of.nome); E.ofiE.textContent = t(o.of.titulo); E.ofi.style.setProperty('--of', '#' + o.of.cor); this.foto(E.ofiC, o.tipo); E.ofi.classList.toggle('chefe', !!o.of.chefe); } });
    // Quem muda de modo mostra na barra onde está e o que fazer.
    if (v) { const mo = o.of.modos && o.modo ? o.est === 'quebrado' || o.est === 'queda' || o.est === 'tonto' ? 'caido' : o.of.modos[o.modo] ? o.modo : '' : ''; this.p('om', o.id + mo, () => { E.ofiE.textContent = t(mo ? o.of.modos[mo] : o.of.titulo); E.ofiE.className = mo ? 'm-' + mo : ''; }); this.p('oh', Math.round(o.hp / o.max * 400), q => E.ofiV.style.setProperty('--v', Math.max(0, q / 400))); this.p('op', Math.round(lim(o.post / o.postM, 0, 1) * 60) + (o.est === 'quebrado' ? 'q' : ''), () => { E.ofiP.style.setProperty('--v', o.est === 'quebrado' ? 1 : lim(o.post / o.postM, 0, 1)); E.ofi.classList.toggle('quebrado', o.est === 'quebrado'); }); }
  }
  missoes(b) {
    const E = this.e, k = b.mis.map(m => m.id + m.est).join(); if (this.c.mk !== k) { this.c.mk = k; E.mis.innerHTML = b.mis.map(m => { const q = BT.missao(m.id, b.ex); return `<li class="${m.est}"><b>${t(q.nome)}</b><span>${m.est === 'feita' ? t(X.feita) : m.est === 'falhou' ? t(X.falhou) : f(q.texto, { n: m.alvo, t: Math.round(m.max) })}</span><em></em></li>`; }).join(''); }
    b.mis.forEach((m, i) => { const li = E.mis.children[i]; if (!li || m.est !== 'ativa') return; const a = m.alvo ? Math.min(m.n, m.alvo) + '/' + m.alvo : '', tt = m.max ? Math.ceil(m.t) + ' s' : '', v = [a, tt].filter(Boolean).join(' · '); const e = li.lastChild; if (e.textContent !== v) { e.textContent = v; li.classList.toggle('pressa', m.max && m.t < 9); } });
  }

  /* ───────── Mapa ───────── */
  mapa(b) {
    const x = this.mx, P = b.P, W = 400; if (this.mp !== P) { this.mp = P; let a = 1e9, c = -1e9, d = 1e9, e = -1e9; for (const s of P.salas) for (const q of s.f.pts) { a = Math.min(a, -q[0]); c = Math.max(c, -q[0]); d = Math.min(d, -q[1]); e = Math.max(e, -q[1]); } const k = (W - 44) / Math.max(c - a, e - d); this.mk = { k, ox: W / 2 - (a + c) / 2 * k, oy: W / 2 - (d + e) / 2 * k }; }
    const { k, ox, oy } = this.mk, X_ = v => -v * k + ox, Z = v => -v * k + oy, tp = this.nq / 60; x.clearRect(0, 0, W, W); x.lineJoin = 'round'; x.lineCap = 'round';
    for (const c of P.corr) { const A = P.salas[c.a], B = P.salas[c.b]; if (!(A.vista || B.vista)) continue; const ab = A.estado === 'livre' && B.estado === 'livre', sel = c.pa.selo || c.pb.selo; x.strokeStyle = ab ? '#5fa9e6' : '#6a5a9e'; x.lineWidth = Math.max(7, c.meia * 1.5 * k); x.beginPath(); x.moveTo(X_(c.pa.x), Z(c.pa.z)); x.lineTo(X_(c.pb.x), Z(c.pb.z)); x.stroke(); if (sel) { const q = c.pa.selo ? c.pa : c.pb; x.fillStyle = '#ff5a40'; x.save(); x.translate(X_((c.pa.x + c.pb.x) / 2), Z((c.pa.z + c.pb.z) / 2)); x.rotate(PI / 4); x.fillRect(-7, -7, 14, 14); x.restore(); } }
    for (const s of P.salas) {
      if (!s.vista && !s.conhecida) continue; const lv = s.estado === 'livre', lt = s.estado === 'luta'; x.beginPath(); s.f.pts.forEach((q, i) => i ? x.lineTo(X_(q[0]), Z(q[1])) : x.moveTo(X_(q[0]), Z(q[1]))); x.closePath(); x.fillStyle = lv ? '#3f86c4' : lt ? `rgba(217,65,43,${.62 + .22 * Math.sin(tp * 6)})` : '#3a3064'; x.fill(); x.lineWidth = 4; x.strokeStyle = lv ? '#cfeaff' : lt ? '#ffb09c' : '#9a8bd0'; x.stroke();
      if (s.cruz && b.cruz && b.cruz.nivel > .1) { const c = x.fillStyle; x.fillStyle = b.cruz.limpa ? '#59c8e8' : '#86d21c'; x.fill(); x.stroke(); x.fillStyle = b.cruz.limpa ? c : '#5b2f3a'; for (const p of s.plat) { x.beginPath(); p.f.pts.forEach((q, i) => i ? x.lineTo(X_(q[0]), Z(q[1])) : x.moveTo(X_(q[0]), Z(q[1]))); x.closePath(); x.fill(); } if (lt) continue; }
      this.sinal(x, s, X_(s.cx), Z(s.cz), lv);
    }
    const o = this.obj; if (o) { const r = 9 + 3 * Math.sin(tp * 5), w = lim(X_(o.x), 12, W - 12), y = lim(Z(o.z), 12, W - 12); x.fillStyle = '#ffe08a'; x.strokeStyle = '#0e0c18'; x.lineWidth = 4; x.save(); x.translate(w, y); x.rotate(PI / 4); x.beginPath(); x.rect(-r / 1.4, -r / 1.4, r * 1.4, r * 1.4); x.stroke(); x.fill(); x.restore(); }
    for (const e of b.ini) if (e.vivo && (e.of && !e.copia || e.mens)) { x.fillStyle = e.of ? '#ff4a30' : '#ffd76a'; x.strokeStyle = '#0e0c18'; x.lineWidth = 4; x.beginPath(); x.arc(X_(e.x), Z(e.z), 9, 0, TAU); x.stroke(); x.fill(); }
    const h = b.her; x.save(); x.translate(X_(h.x), Z(h.z)); x.rotate(-h.yaw); x.beginPath(); x.moveTo(0, -17); x.lineTo(12, 13); x.lineTo(0, 6); x.lineTo(-12, 13); x.closePath(); x.fillStyle = '#fff'; x.strokeStyle = '#0e0c18'; x.lineWidth = 5; x.stroke(); x.fill(); x.restore();
  }
  sinal(x, s, cx, cy, lv) {
    x.strokeStyle = x.fillStyle = lv ? '#eaf6ff' : '#d8cdf6'; x.lineWidth = 4.5; x.beginPath();
    if (s.tipo === 'guarnicao') { x.moveTo(cx, cy - 15); x.bezierCurveTo(cx + 3, cy - 6, cx + 11, cy - 2, cx + 9, cy + 6); x.arc(cx, cy + 5, 9, 0, PI); x.bezierCurveTo(cx - 9, cy - 1, cx - 2, cy - 5, cx, cy - 15); lv ? x.fill() : x.stroke(); }
    else if (this.ex.desce && s.tipo === 'escada') { x.moveTo(cx - 13, cy - 11); x.lineTo(cx - 4, cy - 11); x.lineTo(cx - 4, cy - 1); x.lineTo(cx + 5, cy - 1); x.lineTo(cx + 5, cy + 9); x.lineTo(cx + 13, cy + 9); x.stroke(); }
    else if (this.ex.desce && s.tipo === 'arena') { for (const i of [-9, 0, 9]) { x.moveTo(cx + i + 2, cy - 13); x.quadraticCurveTo(cx + i - 6, cy, cx + i + 1, cy + 13); } x.stroke(); }
    else if (s.tipo === 'escada' || s.tipo === 'arena') { x.moveTo(cx - 14, cy - 9); x.lineTo(cx + 14, cy - 9); x.moveTo(cx - 10, cy - 2); x.lineTo(cx + 10, cy - 2); x.moveTo(cx - 8, cy - 9); x.lineTo(cx - 8, cy + 12); x.moveTo(cx + 8, cy - 9); x.lineTo(cx + 8, cy + 12); x.stroke(); }
    else if (s.tipo === 'santuario') { x.moveTo(cx, cy - 12); x.quadraticCurveTo(cx + 11, cy + 2, cx + 7, cy + 7); x.arc(cx, cy + 5, 7.4, .2, PI - .2); x.quadraticCurveTo(cx - 11, cy + 2, cx, cy - 12); x.fill(); }
    else if (s.tipo === 'tesouro') { x.rect(cx - 10, cy - 8, 20, 16); x.moveTo(cx - 10, cy - 1); x.lineTo(cx + 10, cy - 1); x.stroke(); }
    else if (s.tipo === 'tambores') { x.arc(cx, cy, 10, 0, TAU); x.stroke(); x.beginPath(); x.arc(cx, cy, 3.5, 0, TAU); x.fill(); }
    else if (s.tipo === 'resgate') { x.moveTo(cx - 9, cy + 11); x.quadraticCurveTo(cx - 7, cy - 10, cx + 10, cy - 12); x.quadraticCurveTo(cx + 8, cy + 4, cx - 5, cy + 6); x.stroke(); }
  }

  /* ───────── Lousa: marcas presas ao mundo ───────── */
  // Para onde ir agora: a porta certa até a próxima Aoi, a escadaria ou a saída.
  objetivo(b) {
    const P = b.P, s = P.salas[b.salaAtual], h = b.her; if (!s || b.nexus || s.estado === 'luta') return null; if (s.saida && s.estado === 'livre') return { x: s.saida.x, y: s.y + 2.6, z: s.saida.z }; if (s.tipo === 'santuario' && !s.usada) return { x: s.cx, y: s.y + 2.6, z: s.cz };
    const quer = b.acesas < b.cfg.aoi ? 'guarnicao' : b.cfg.chefe ? null : 'escada', de = { [s.id]: -1 }, F = [s.id]; let a = -1; while (F.length) { const i = F.shift(), q = P.salas[i]; if (i !== s.id && q.estado === 'bruma' && (quer == null || q.tipo === quer)) { a = i; break; } for (const v of q.vizinhas) if (de[v] == null && !(P.salas[v].tipo === 'escada' && quer !== 'escada')) { de[v] = i; F.push(v); } } if (a < 0) return null; while (de[a] !== s.id && de[a] >= 0) a = de[a];
    const n = P.salas[a], c = P.corr.find(c => c.a === s.id && c.b === a || c.b === s.id && c.a === a); if (!c) return null; const pt = c.pa.sala === s.id ? c.pa : c.pb, ou = pt === c.pa ? c.pb : c.pa, d = Math.hypot(pt.x - h.x, pt.z - h.z), fora = (h.x - pt.x) * (ou.x - pt.x) + (h.z - pt.z) * (ou.z - pt.z) > 0; const q = d < 3 || fora ? ou : pt; return { x: q.x, y: q.y + 3.2, z: q.z, n };
  }
  naTela(cam, x, y, z) { const v = this.v || (this.v = new G.THREE.Vector3()); v.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); const a = v.z < -.1; v.applyMatrix4(cam.projectionMatrix); return { x: (v.x * .5 + .5) * this.w, y: (.5 - v.y * .5) * this.h, f: a }; }
  // Se o ponto saiu da tela, vira uma seta na borda.
  borda(q, m) { const cx = this.w / 2, cy = this.h / 2; let dx = q.x - cx, dy = q.y - cy; if (q.f && q.x > m && q.x < this.w - m && q.y > m && q.y < this.h - m) return null; if (!q.f) { dx = -dx; dy = Math.abs(dy) + 80; } const k = Math.min((cx - m) / Math.max(1, Math.abs(dx)), (cy - m) / Math.max(1, Math.abs(dy))); return { x: cx + dx * k, y: cy + dy * k, a: Math.atan2(dy, dx) }; }
  lousaQ(dt, b, cam) {
    const x = this.x, h = b.her, d = this.d, tp = this.tp = (this.tp || 0) + dt; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, this.w, this.h); const pal = this.j.pal; if (pal.cam.fixa) return; cam.updateMatrixWorld();
    x.textAlign = 'center'; x.textBaseline = 'middle'; const FT = "'Reggae One','Arial Black',sans-serif", u = this.w > 700 ? 1 : .8, cin = pal.cam.cin && !pal.cam.cin.mudo;
    const texto = (s, X_, Y, c, tam, o) => { x.font = tam * u + 'px ' + (o || FT); x.lineWidth = Math.max(3, tam * .2); x.lineJoin = 'round'; x.strokeStyle = 'rgba(14,12,24,.85)'; x.strokeText(s, X_, Y); x.fillStyle = c; x.fillText(s, X_, Y); };
    if (this.nq % 6 === 0) this.obj = this.objetivo(b);
    if (!cin) {
      const o = this.obj; if (o) { const q = this.naTela(cam, o.x, o.y, o.z), e = this.borda(q, 74), m = Math.hypot(o.x - h.x, o.z - h.z), y = e ? e.y : q.y + Math.sin(tp * 3) * 5, X_ = e ? e.x : q.x; x.save(); x.translate(X_, y); x.rotate(PI / 4); x.fillStyle = '#ffe08a'; x.strokeStyle = 'rgba(14,12,24,.9)'; x.lineWidth = 5; x.strokeRect(-8, -8, 16, 16); x.fillRect(-8, -8, 16, 16); x.restore(); if (e) this.seta(x, e, '#ffe08a', 25); texto(Math.round(m) + ' m', X_, y + 25, '#fff3cf', 15, "'Alegreya Sans',sans-serif"); }
      for (const e of b.ini) if (e.vivo && (e.of && !e.copia && e.est !== 'entra' || e.mens)) { const q = this.naTela(cam, e.x, e.y + (e.alto || 0) + (e.of ? e.of.alt + .5 : 1.9), e.z), g = this.borda(q, 56), c = e.of ? '#' + e.of.cor : '#ffd76a'; if (g) { this.seta(x, g, c, 0, 1.5); } else if (e.mens) texto('!', q.x, q.y + Math.sin(tp * 9) * 4, c, 34); else if (Math.hypot(e.x - h.x, e.z - h.z) > 5) texto(t(e.of.nome), q.x, q.y, '#fff', 16); }
      for (const a of b.ali) if (a.nome && a.vivo) { const q = this.naTela(cam, a.x, a.y + 2.4, a.z), g = this.borda(q, 50); if (g) { if (a.isca) this.seta(x, g, '#a6e8ff', 0, 1.3); } else { texto(a.nome, q.x, q.y - 9, '#d8f2ff', 14); x.fillStyle = 'rgba(14,12,24,.7)'; x.fillRect(q.x - 31, q.y + 2, 62, 7); x.fillStyle = '#8fd0ff'; x.fillRect(q.x - 30, q.y + 3, 60 * lim(a.hp / a.max, 0, 1), 5); } }
      const tr = h.trava; if (tr && tr.vivo) { const q = this.naTela(cam, tr.x, tr.y + (tr.alto || 0) + (tr.of ? tr.of.alt * .55 : 1), tr.z); if (q.f) { x.save(); x.translate(q.x, q.y); x.rotate(tp * 1.4); x.strokeStyle = '#fff'; x.lineWidth = 3; const r = 24 + Math.sin(tp * 6) * 2; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(0, 0, r, i * PI / 2 + .28, i * PI / 2 + 1.29); x.stroke(); } x.restore(); } }
      const tot = b.zonas.length; if (h.gua && h.guaT < .22 && !tot) { /* a janela de aparar já aparece no corpo */ }
    }
    for (const n of pal.num) { const q = this.naTela(cam, n.x, n.y + n.t * 1.5, n.z); if (!q.f) continue; const k = n.t < .08 ? .6 + n.t * 8 : 1.24 - lim((n.t - .08) * 3, 0, .24), a = 1 - lim((n.t - .45) / .3, 0, 1); x.globalAlpha = a; texto(Math.round(n.v), q.x, q.y, n.f ? '#ffe9b8' : '#fff', (n.f ? 30 : 20) * k); x.globalAlpha = 1; }
    if (b.nexus && this.prox) { const n = this.prox, q = this.naTela(cam, n.x, n.y + (n.portal ? 4.6 : n.id === 'lobo' ? 1.7 : 2.5), n.z); if (q.f) { const s = n.portal ? f(n.ativo ? X.portal : X.fechado, { n: t(n.nome) }) : f(X.falar, { n: t(n.nome) }); const fec = n.portal && !n.ativo; if (!fec && !this.j.toque) { x.font = 17 * u + 'px ' + FT; const w = x.measureText(s).width / 2 + 22; x.fillStyle = '#e9e6f4'; x.beginPath(); x.roundRect(q.x - w - 13, q.y - 15, 29, 30, 6); x.fill(); x.fillStyle = '#1c1838'; x.fillText('F', q.x - w + 1.5, q.y + 1); texto(s, q.x + 18, q.y, '#fff', 17); } else texto(s, q.x, q.y, fec ? '#c9c2e6' : '#fff', 17); } }
    if (b.nexus && this.j.b.P.gente) for (const n of b.P.gente) { if (this.prox === n) continue; const m = Math.hypot(n.x - h.x, n.z - h.z); if (m > 26) continue; const q = this.naTela(cam, n.x, n.y + (n.id === 'lobo' ? 1.5 : 2.4), n.z); if (q.f) { x.globalAlpha = lim((27 - m) / 8, 0, .9); texto(t(GENTE[n.acao].q), q.x, q.y, '#e9e6f4', 15); x.globalAlpha = 1; } }
  }
  seta(x, e, c, r, k) { x.save(); x.translate(e.x, e.y); x.rotate(e.a); x.scale(k || 1, k || 1); x.translate(r || 0, 0); x.beginPath(); x.moveTo(15, 0); x.lineTo(-6, -11); x.lineTo(-1, 0); x.lineTo(-6, 11); x.closePath(); x.lineWidth = 5; x.strokeStyle = 'rgba(14,12,24,.9)'; x.stroke(); x.fillStyle = c; x.fill(); x.restore(); }

  /* ───────── Faixas, apresentações e falas ───────── */
  faixa(kj, tit, sub, o) { this.fila.push(Object.assign({ kj, tit, sub, d: 2.1 }, o)); if (this.fila.length > 3) this.fila.splice(0, this.fila.length - 3); }
  fala(quem, txt, k, d) { this.falas.push({ quem, txt, k, d: d || 1.6 + t(txt).length * .045 }); if (this.falas.length > 3) this.falas.shift(); }
  tempos(dt) {
    const E = this.e, cin = this.j.pal.cam.cin, F = E.faixa; if (this.ft > 0) { if ((this.ft -= dt) <= .28 && !this.sai) { this.sai = 1; F.classList.add('sai'); } if (this.ft <= 0) F.hidden = true; }
    if (this.ft <= 0 && this.fila.length && !(this.ini && this.ini.t > 0)) { const q = this.fila.shift(); this.ft = q.d; this.sai = 0; F.className = 'faixa' + (q.c ? ' ' + q.c : ''); F.innerHTML = (q.kj ? `<em${this.ex.kj ? ' lang="ja"' : ''}>${q.kj}</em>` : '') + `<div><b>${q.tit}</b>${q.sub ? `<span>${q.sub}</span>` : ''}</div>`; F.hidden = true; void F.offsetWidth; F.hidden = false; }
    if (this.flt > 0) { if ((this.flt -= dt) <= 0) E.fala.hidden = true; } else if (this.falas.length) { const q = this.falas.shift(); this.flt = q.d; E.fala.innerHTML = `<canvas width="120" height="120"></canvas><p><b>${t(q.quem)}</b>${t(q.txt)}</p>`; if (q.k && this.rt[q.k]) this.foto(E.fala.firstChild, q.k); else E.fala.firstChild.hidden = true; E.fala.hidden = false; }
    if (this.ini) { this.ini.t -= dt; if (this.ini.t <= 0) { E.apres.hidden = true; this.ini = null; } }
    this.p('cn', !!(cin && !cin.mudo && !this.j.pal.cam.fixa), v => { E.cine.classList.toggle('on', v); }); this.p('hs', !!(cin && !cin.mudo) || this.j.est === 'conversa' || this.j.est === 'revela' || this.j.est === 'bencao', v => this.hud.classList.toggle('some', v));
  }
  apresenta(o, d, linha, esp) { const E = this.e; E.apres.className = 'apres' + (esp ? ' esp' : ''); E.apres.style.setProperty('--of', '#' + o.cor); E.apres.innerHTML = esp ? `<em${this.ex.kj ? ' lang="ja"' : ''}>${this.kj('奥義', o.ic)}</em><b>${t(o.nome)}</b>` : `<span>${t(o.titulo)}</span><b>${t(o.nome)}</b>${linha ? `<p>“${t(linha)}”</p>` : ''}`; E.apres.hidden = true; void E.apres.offsetWidth; E.apres.hidden = false; this.ini = { t: d }; }
  dica(tec, txt) { const d = this.e.dica; if (!txt) { d.hidden = true; return; } d.innerHTML = tec.map(k => `<kbd>${k}</kbd>`).join('') + `<span>${txt}</span>`; d.hidden = true; void d.offsetWidth; d.hidden = false; }
  aviso(txt) { this.p('av', txt || '', v => { this.e.aviso.textContent = v; this.e.aviso.hidden = !v; }); }
  ev(e, b) { const g = EV[e.t]; if (g) g.call(this, e, b); }

  /* ───────── Menus ───────── */
  // Redesenhar a mesma folha não repete a entrada e guarda a rolagem e o botão em foco.
  abre(cls, html, o) {
    const m = this.menu, igual = this.aberto === cls, irma = igual || !!(this.aberto && o && o.grupo && this.grupo === o.grupo), pa = igual && m.querySelector('.papel'), rol = pa ? pa.scrollTop : 0, at = igual && D.activeElement && D.activeElement.dataset ? D.activeElement.dataset : null, sel = at && at.a ? `[data-a="${at.a}"]` + (at.v ? `[data-v="${at.v}"]` : '') : null;
    this.fecha(1); this.grupo = o && o.grupo; m.className = 'menu ' + cls + (irma ? ' quieta' : ''); m.innerHTML = html; m.hidden = false; if (rol) m.querySelector('.papel').scrollTop = rol; this.camadas.classList.add('some'); this.lousa.style.visibility = 'hidden'; this.aberto = cls; this.aoFechar = o && o.fecha; m.onclick = e => { const q = e.target.closest('[data-a]'); if (!q || q.disabled) return; if (q.dataset.s !== 'nada') this.j.som.ui(q.dataset.s || 'ok'); (o && o.a ? o.a : () => {})(q.dataset.a, q.dataset.v, q); }; m.oninput = e => { const q = e.target.closest('[data-i]'); if (q && o && o.i) o.i(q.dataset.i, +q.value); }; m.onpointerover = e => { const q = e.target.closest('[data-a]'); if (q && q !== this.sob) { this.sob = q; if (!q.disabled) this.j.som.toca('uiA', { v: .16 }); } };
    const b = sel && m.querySelector(sel + ':not(:disabled)') || m.querySelector('[data-foco]') || m.querySelector('[data-a]:not(:disabled):not(.x)') || m; m.tabIndex = -1; if (!this.j.toque) b.focus({ preventScroll: true });
  }
  fecha(troca) { if (this.menu.hidden) return; this.menu.hidden = true; this.camadas.classList.remove('some'); this.lousa.style.visibility = ''; this.menu.innerHTML = ''; this.aberto = null; this.sob = null; const f_ = this.aoFechar; this.aoFechar = null; if (!troca && f_) f_(); }
  // Setas e controle andam pelos botões. Dentro de uma grade, para cima e para baixo pulam uma fileira; na borda, saem dela.
  anda(d, vert) {
    const L = [...this.menu.querySelectorAll('[data-a]:not(:disabled),input')], at = D.activeElement, g = at && at.closest('[data-grade]'); if (!L.length) return; let i = L.indexOf(at), n = -1;
    if (vert && g) { const Q = L.filter(q => g.contains(q)), y = q => Math.round(q.getBoundingClientRect().top), k = Q.indexOf(at), c = Q.filter(q => y(q) === y(Q[0])).length, u = Q.length - 1; if (Q[k + d * c]) n = L.indexOf(Q[k + d * c]); else if (d > 0 && y(Q[u]) > y(at)) n = L.indexOf(Q[u]); else i = L.indexOf(Q[d > 0 ? u : 0]); }
    if (n < 0) { n = (i + d + L.length) % L.length; const h = L[n].closest('[data-grade]'), en = vert && h && h !== g && h.querySelector('[data-entra]'); if (en) n = L.indexOf(en); } L[n].focus(); this.j.som.toca('uiA', { v: .2 });
  }

  titulo(cb) { this.abre('titulo', `<div><h1>Bonfire <br>Nexus</h1><p>${t(X.conceito)}</p><nav><button data-a="entrar" data-foco>${t(X.entrar)}</button><button data-a="direto" data-v="tsunari">${t(X.subir)}</button><button data-a="direto" data-v="velaryn">${t(X.descerV)}${this.j.pf.viu.velaryn ? '' : `<em class="tem" title="${t(X.nova)}"></em>`}</button><button data-a="altar">${t(X.altar)}</button><button data-a="robo">${t(X.assistir)}</button></nav><div class="dupla">${this.j.jan.botao('mini')}<button class="mini" data-a="lingua">${t(X.lingua)}</button></div></div>`, { a: cb }); }
  bencaos(L, cb) { this.abre('ben', `<div><h2>${t(X.escolha)}</h2><p>${t(X.vale)}</p><div class="ofudas">${L.map((k, i) => { const q = BT.BENCAOS[k]; return `<button class="ofuda" data-a="${k}" style="--b:#${q.cor};--i:${i}"><i>${BT.icone(k)}</i><b>${t(q.nome)}</b><span>${t(q.desc)}</span><kbd>${i + 1}</kbd></button>`; }).join('')}</div></div>`, { a: cb }); }
  pausa(o, cb) {
    const pf = this.j.pf, nv = (k, v) => `<label><span>${t(X[k])}</span><input type="range" min="0" max="1" step=".05" value="${v}" data-i="${k}"></label>`;
    this.abre('pausa', `<div class="papel"><h2>${t(X.pausa)}</h2><nav><button data-a="continua" data-foco>${t(X.continua)}</button>${o.nexus ? '' : `<button data-a="desiste">${t(X.desiste)}</button>`}${this.j.jan.botao()}</nav>${this.j.jan.dica()}<div class="aj">${nv('som', pf.som)}${nv('musica', pf.musica)}${nv('sens', pf.sens == null ? .5 : pf.sens)}<div class="q"><span>${t(X.qual)}</span>${X.qs[BT.lingua].map((n, i) => `<button data-a="q" data-v="${i}" aria-pressed="${i === this.j.img.q}">${n}</button>`).join('')}</div><button class="mini" data-a="lingua">${t(X.lingua)}</button></div></div><div class="papel tecl"><h3>${t(X.teclas)}</h3><dl>${TECLAS.map(([a, c]) => `<dt>${t(a)}</dt><dd>${t(c)}</dd>`).join('')}</dl></div>`, { a: cb, i: (k, v) => this.j.ajuste(k, v), fecha: () => cb('continua') });
  }
  folha(k, corpo, o, cls, fala) { const g = GENTE[k]; this.abre('folha ' + (cls || k), `<div class="papel"><header><canvas width="160" height="160"></canvas><div><h2>${t(g.q)}</h2><small>${t(g.s)}</small></div><button class="x" data-a="fechar" data-s="volta" aria-label="${t(X.fechar)}">✕</button></header><p class="diz">“${t(fala || g.f)}”</p>${corpo}</div>`, o); this.foto(this.menu.querySelector('canvas'), { fogueira: 'lobo', arsenal: 'sorna', expedicao: 'tabatha', feitos: 'bardo', velas: 'elfa' }[k]); }
  saldo() { return `<p class="saldo">${BT.icone('brasa')}<b>${mil(this.j.pf.brasas)}</b> ${t(X.brasas)}</p>`; }
  fogueira(cb) {
    const pf = this.j.pf; this.folha('fogueira', this.saldo() + `<ul class="melh">${Object.keys(BT.MELHORIAS).map(k => { const m = BT.MELHORIAS[k], n = pf.melhorias[k] || 0, pr = m.preco[n], max = n >= m.max, da = !max && pf.brasas >= pr; return `<li>${BT.icone(k)}<div><b>${t(m.nome)}</b><span>${t(m.desc)}</span><i>${Array.from({ length: m.max }, (_, i) => `<u class="${i < n ? 'on' : ''}"></u>`).join('')}</i></div><button data-a="compra" data-v="${k}" ${da ? '' : 'disabled'}>${max ? t(X.cheio) : da ? f(X.comprar, { n: pr }) : f(X.falta, { n: mil(pr - pf.brasas) })}</button></li>`; }).join('')}</ul>`, { a: cb, fecha: () => cb('fechar') });
  }
  // Os dois reforços feitos com os materiais do altar.
  forja(cb) {
    const pf = this.j.pf, B = BT.bonus(pf), pc = v => '+' + Math.round(v * 100) + '%';
    this.folha('arsenal', this.abasSorna('forja') + `<ul class="melh forja">${Object.keys(BT.FORJA).map(k => { const m = BT.FORJA[k], n = pf.forja[k], max = n >= BT.FORJA_MAX, c = BT.custoDaForja(n + 1), da = BT.podeForjar(pf, k); return `<li>${BT.icone(k === 'fio' ? 'fio' : 'vida')}<div><b>${t(m.nome)}</b><span>${t(m.desc)}</span><i>${Array.from({ length: BT.FORJA_MAX }, (_, i) => `<u class="${i < n ? 'on' : ''}"></u>`).join('')}</i>${max ? '' : `<p class="cst">${m.usa.map((id, i) => `<span class="${pf.mat[id] < c[i] ? 'falta' : ''}">${BT.icone(id)}<b>${mil(pf.mat[id])}/${c[i]}</b> ${t(BT.MATERIAIS[id].nome)}</span>`).join('')}</p>`}</div><button data-a="forja" data-v="${k}" ${da ? '' : 'disabled'}>${max ? t(X.cheio) : t(X.forjar)}</button></li>`; }).join('')}</ul><p class="pe">${t(X.forjaDe)}</p><h3>${t(X.somado)}</h3><p>${f(X.somaT, { v: pc(B.vida), d: pc(B.dano) })}</p>`, { a: cb, fecha: () => cb('fechar') }, null, X.sornaForja);
  }
  abasSorna(k) { const pf = this.j.pf, da = Object.keys(BT.FORJA).some(q => BT.podeForjar(pf, q)); return `<div class="abas"><button data-a="aba" data-v="classe" aria-pressed="${k === 'classe'}">${t(X.classe)}</button><button data-a="aba" data-v="forja" aria-pressed="${k === 'forja'}">${t(X.forja)}${da ? `<em class="tem" title="${t(X.forjaDa)}"></em>` : ''}</button></div>`; }
  arsenal(id, cb) {
    const H = BT.HEROIS[id], pf = this.j.pf, w = BT.ARMAS[BT.armaDe(pf, id)], est = { campeao: [.9, .86, .62, .6], cavaleiro: [.8, .7, 1, .55], sombra: [.52, .62, .5, 1] }[id];
    this.folha('arsenal', this.abasSorna('classe') + `<div class="classes">${BT.ORDEM.map(k => `<button data-a="classe" data-v="${k}" aria-pressed="${k === id}" style="--c:#${BT.HEROIS[k].cor}"><canvas data-k="${k}" width="144" height="144"></canvas><span>${t(BT.HEROIS[k].nome)}</span></button>`).join('')}</div><p class="lema">${t(H.lema)}</p><p class="mao" style="--c:#${(w || H).cor}">${BT.icone(id)}<span>${t(X.naMao)}</span><b>${t(w ? w.nome : X.daClasse)}</b></p><dl class="est" style="--c:#${H.cor}">${['vida', 'dano', 'alcance', 'veloz'].map((k, i) => `<dt>${t(X[k])}</dt><dd><i style="--v:${est[i]}"></i></dd>`).join('')}</dl><ul class="tl" style="--c:#${H.cor}">${H.tec.concat(H.esp).map((q, i) => `<li>${BT.icone(q.id)}<div><b>${t(q.nome)}</b><span>${q.desc ? t(q.desc) : t(X.quandoEsp)}</span></div></li>`).join('')}</ul><button class="vai" data-a="usar" data-v="${id}" ${pf.heroi === id ? 'disabled' : ''}>${t(pf.heroi === id ? X.usando : X.usar)}</button>`, { a: cb, fecha: () => cb('fechar') });
    for (const c of this.menu.querySelectorAll('canvas[data-k]')) this.foto(c, c.dataset.k); const b = this.menu.querySelector(`[data-v="${id}"]`); if (b && !this.j.toque) b.focus({ preventScroll: true });
  }
  expedicao(exp, g, cb) {
    const pf = this.j.pf, ex = BT.EXPEDICOES[exp], M = BT.melhores(pf, exp); this.folha('expedicao', `<div class="abas">${Object.keys(BT.EXPEDICOES).map(k => `<button data-a="exp" data-v="${k}" aria-pressed="${k === exp}">${t(BT.EXPEDICOES[k].nome)}${pf.viu[k] || k === 'tsunari' ? '' : `<em class="tem" title="${t(X.nova)}"></em>`}</button>`).join('')}</div><ol class="andares${ex.desce ? ' desce' : ''}">${ex.andares.map(a => `<li><em>${a.silaba}</em><div><b>${t(a.nome)}</b><span>${t(a.frase)}</span></div></li>`).join('')}</ol><h3>${t(X.densa)}</h3><div class="graus">${BT.GRAUS.map((q, i) => { const m = M[i]; return `<button data-a="grau" data-v="${i}" aria-pressed="${i === g}"><b>${t(q.nome)}</b><span>${t(X.brasas)} ×${q.brasa}${m ? ' · ' + m : ''}</span></button>`; }).join('')}</div><button class="vai" data-a="partir" data-v="0" data-foco>${t(X.partir)}</button><p class="atalho">${t(X.atalho)} <button data-a="partir" data-v="1">${f(X.andarN, { n: 2 })}</button> <button data-a="partir" data-v="2">${t(X.oChefe)}</button></p>`, { a: cb, fecha: () => cb('fechar') }, null, ex.diz);
  }
  feitos(cb) {
    const pf = this.j.pf, H = BT.HEROIS[pf.heroi]; this.folha('feitos', `<h3>${t(X.feitos)}</h3><dl class="nums"><dt>${t(X.idas)}</dt><dd>${mil(pf.idas)}</dd><dt>${t(X.vits)}</dt><dd>${mil(pf.vitorias)}</dd><dt>${t(X.kos)}</dt><dd>${mil(pf.koTotal)}</dd></dl><h3>${t(X.notas)}</h3><table class="notas"><tr><td></td>${Object.values(BT.EXPEDICOES).map(x => `<th scope="col">${t(x.nome)}</th>`).join('')}</tr>${BT.GRAUS.map((g, i) => `<tr><th scope="row">${t(g.nome)}</th>${Object.keys(BT.EXPEDICOES).map(k => `<td>${BT.melhores(pf, k)[i] || '–'}</td>`).join('')}</tr>`).join('')}</table><h3>${f(X.golpes, { n: t(H.nome) })}</h3><ol class="golp">${H.f.map((q, i) => `<li><span>${X.quando[BT.lingua][i]}</span><b>${t(q.nome)}</b></li>`).join('')}</ol>`, { a: cb, fecha: () => cb('fechar') });
  }
  resultado(run, ganho, ambar, cb) {
    const ex = BT.EXPEDICOES[run.exp] || BT.EXPEDICOES.tsunari, tx = k => t(ex.textos && ex.textos[k] || X[k]), n = BT.nota(run), v = run.venceu, L = [[X.ko, mil(run.ko)], [X.tempo, relogio(run.tempo)], [X.sofrido, mil(run.dano)], [X.missoes, run.missoes]];
    this.abre('fim' + (v ? ' venceu' : ''), `<div>${ex.kj ? `<em lang="ja">${v ? '勝利' : '無念'}</em>` : `<em class="ic">${BT.icone(v ? 'gota' : 'garra')}</em>`}<h2>${tx(v ? 'venceu' : 'perdeu')}</h2><p>${tx(v ? 'nome' : 'quase')}</p><div class="nota"><b>${n.letra}</b><ul>${L.map((q, i) => `<li style="--v:${n.partes[i]};--i:${i}"><span>${t(q[0])}</span><strong>${q[1]}</strong><i></i></li>`).join('')}</ul></div><p class="ganho"><i>${BT.icone('brasa')}<span>+<b>${mil(ganho)}</b> ${t(X.brasas)}</span></i>${ambar ? `<i>${BT.icone('ambar')}<span>+<b>${mil(ambar)}</b> ${t(X.ambar)}</span></i>` : ''}<i>${t(X.cadeia)}: ${run.cadeiaMax}</i></p><nav><button data-a="nexus" data-foco>${t(X.desiste)}</button><button data-a="deNovo">${t(X.deNovo)}</button>${ambar && BT.custo(this.j.pf, 1).ambar <= this.j.pf.ambar ? `<button data-a="altar">${t(X.altar)}</button>` : ''}</nav></div>`, { a: cb });
  }
  // Tela de carga: painéis de papel que se dobram conforme o lugar fica pronto.
  carga(tit, sub, sil) { const p_ = this.pano; if (!tit) { p_.classList.add('sai'); setTimeout(() => { if (p_.classList.contains('sai')) p_.hidden = true; }, 520); return; } p_.className = 'carga'; p_.innerHTML = `<div>${sil ? `<em${sil.length > 3 ? ' class="longa"' : ''}>${sil}</em>` : ''}<h2>${tit}</h2><p>${sub || ''}</p><div class="dobras">${'<i></i>'.repeat(12)}</div></div>`; p_.hidden = false; this.db = [...p_.querySelectorAll('i')]; this.dn = 0; }
  andou(u) { const n = Math.floor(u * 12 + .001); while (this.dn < n && this.db[this.dn]) this.db[this.dn++].classList.add('on'); }
};
Object.assign(X, {
  classe: ['Classe', 'Class'], forja: ['Forja', 'Forge'], forjar: ['Forjar', 'Forge'], naMao: ['Arma em uso', 'Weapon in use'], daClasse: ['Arma da classe', 'Class weapon'], forjaDa: ['Dá para forjar', 'Ready to forge'], somado: ['Somando tudo', 'All added up'], somaT: ['Cópias em uso e forja: {v} de vida e {d} de dano.', 'Copies in use and forge: {v} health and {d} damage.'],
  forjaDe: ['Os materiais são as velas de 1★ e de 2★ do Altar das Velas.', 'Materials are the 1★ and 2★ candles from the Candle Altar.'],
  sornaForja: ['Traz as sobra do altar que eu bato. Ferro num tem orgulho, tem serventia.', "Bring me them altar scraps an' I'll 'ammer 'em in. Iron ain't proud, it's useful."]
});
X.quandoEsp = ['Gasta 100 de Chama. A Chama enche quando você acerta.', 'Spends 100 Flame. Your hits fill the Flame.'];

const KJ = { 100: '百', 200: '二百', 300: '三百', 400: '四百', 500: '五百', 1000: '一騎当千', 1500: '千五百', 2000: '二千' };
const EV = {
  sala(e, b) { const s = e.s, N = (b.ex.salas || X.sala)[s.tipo]; if (e.paz || b.nexus) return; if (s.tipo !== 'entrada' && s.tipo !== 'arena') this.faixa('', t(N[b.P.andar] || N[0]), s.oficial ? t(BT.OFICIAIS[s.oficial].nome) : t(X.cerco), { d: 1.6, c: 'baixa' }); },
  oficial(e) { this.apresenta(e.of, e.chefe ? 3.1 : 2.1, e.of.entra); }, fase(e) { if (e.of.chefe) { const l = e.n === 2 ? e.of.fase2 : e.of.fase3; this.fala(e.of.nome, l, e.e.tipo, 4.2); } },
  cresceu(e) { if (e.of.vira) this.fala(e.of.nome, e.of.vira, e.e.tipo, 3.6); },
  // Na primeira vez que o ácido pega, uma faixa explica o que ele faz.
  corroi() { const pf = this.j.pf; if (pf.viu.acido) return; pf.viu.acido = 1; this.j.salva(); this.faixa('', t(X.corroido), t(X.corroiT), { d: 3.2, c: 'baixa acida' }); },
  // Arena do dragão: a faixa ensina o canal, e a tecla de guarda aparece a cada rasante até o primeiro aparo.
  encheu() { this.faixa('', t(X.fique), t(X.fiqueT), { d: 3.6, c: 'baixa acida' }); },
  prepara(e) { const j = this.j; if (!e.g.rasa || j.pf.viu.rasante || j.est !== 'andar' || j.robo) return; this.dica([j.toque ? BT.icone('espelho') : j.mando ? 'LB' : 'E'], t(X.apareR)); this.dicaR = 1; },
  freou() { if (this.dicaR) { this.dicaR = 0; this.dica(); } },
  derrubou(e) { if (this.dicaR) { this.dicaR = 0; this.dica(); } if (e.ras && !this.j.pf.viu.rasante && !this.j.robo) { this.j.pf.viu.rasante = 1; this.j.salva(); } },
  oficialCaiu(e) { this.falas = []; this.faixa(this.kj('敵将撃破', 'cortes'), f(X.caiu, { n: t(e.of.nome) }), '', { d: 2.3, c: 'forte' }); this.fala(e.of.nome, e.of.cai, e.e.tipo, 4.6); },
  marco(e) { this.faixa(this.ex.kj ? KJ[e.n] || '' : BT.icone('estandarte'), mil(e.n) + ' K.O.', '', { d: 1.5, c: 'marco' }); },
  capturada(e, b) { const s = e.s; if (s.tipo === 'entrada') return; const g = s.tipo === 'guarnicao'; this.faixa(this.kj('制圧', g ? 'lampiao' : 'gota'), t(X.tomada), g ? f(this.tx('velaN'), { n: Math.min(b.acesas, b.cfg.aoi), t: b.cfg.aoi }) : t(this.tx('paz')), { d: 2.3, c: 'aoi' }); },
  selo() { this.faixa(this.kj('開門', 'descida'), t(this.tx('abriu')), '', { d: 2.2, c: 'aoi' }); }, limpou(e, b) { const q = b.ex.falas[e.amiga ? 'limpaAmiga' : 'limpa']; this.fala(q.quem, q.txt, e.amiga ? b.pp.amigo : b.pp.aliado, 3.2); }, reforco(e, b) { const q = b.ex.falas.reforco; this.fala(q.quem, q.txt, b.pp.aliado); },
  missao(e) { this.c.mk = null; }, missaoFim(e, b) { this.faixa('', t(BT.missao(e.m.id, b.ex).nome), t(e.ok ? X.feita : X.falhou), { d: 1.3, c: e.ok ? 'baixa boa' : 'baixa ruim' }); }, fala(e) { this.fala(e.quem, e.txt, e.ret); },
  especial(e) { this.apresenta({ cor: this.H.cor, nome: e.d.nome, ic: this.H.esp.id }, .95, null, 1); }, morte() { this.j.lic = -1; this.dica(); }, puxao() { this.faixa('', t(X.voltou), '', { d: 1.8, c: 'forte' }); },
  semChama() { const s = this.sl[3]; s.classList.remove('nega'); void s.offsetWidth; s.classList.add('nega'); }, chamaCheia() { const s = this.sl[3]; s.classList.remove('acende'); void s.offsetWidth; s.classList.add('acende'); }, abencoado(e) { const q = BT.BENCAOS[e.k]; this.faixa('', t(q.nome), t(q.desc), { d: 1.9, c: 'baixa' }); }
};
})(typeof window !== 'undefined' ? window : globalThis);
