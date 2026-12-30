// Efeitos originais do Nexus. Um WAV mono evita abrir uma conexão por golpe.
// Início e comprimento em amostras a 32 kHz. O contexto pode rodar em outra frequência.
(function (G) {
'use strict';
const BT = G.BT;
const trechos = {
  lamina: [0, 14336],
  faca: [18176, 8640],
  ponta: [30656, 10336],
  tranco: [44832, 22176],
  elos: [70848, 17600],
  guarda: [92288, 22304],
  aparo: [118432, 15104],
  brasa: [137376, 42880],
  estouro: [184096, 33824],
  gelo: [221760, 29376],
  cacos: [254976, 33536],
  vulto: [292352, 20352],
  sombra: [316544, 29408],
  portal: [349792, 79040],
  asa: [432672, 44000],
  fera: [480512, 60224],
  raio: [544576, 36601],
  luz: [585017, 50848],
  carga: [639705, 25280],
  recolher: [668825, 23200],
  ocaso: [695865, 46424],
};

// Cada entrada é [som, ganho, velocidade]. O silêncio entre gestos pertence à animação.
const raciais = {
  jeito: ['luz', .34, 1.42], raposa: ['brasa', .53, 1.43],
  sopro: ['fera', .48, 1.21], planar: ['portal', .42, 1.32],
  noite: ['sombra', .57, .74], grito: ['fera', .49, .86],
  luar: ['luz', .38, .76], pedra: ['guarda', .41, .67],
  chifre: ['tranco', .49, .84], asas: ['asa', .47, .87], sucata: ['recolher', .51, 1.2]
};
const tecnicas = {
  corte: ['brasa', .55, 1.5], giro: ['brasa', .52, .86], salto: ['asa', .43, 1.66],
  gancho: ['elos', .57, 1.24], revoada: ['cacos', .42, 1.22], orbitais: ['luz', .34, .86],
  passo: ['vulto', .53, 1.25], fumaca: ['ponta', .38, .76], leque: ['elos', .36, 1.65]
};
const cena = new Set(['abriuPortas','portaDisparou','ergueuLamina']);

BT.Centelhas = class {
  constructor(som) {
    this.s = som;
    this.atras = Object.create(null);
    this.turno = 0;
    this.vozes = 0;
    this.pronta = false;
    this.carregou = this.abrir(som.ctx).catch(() => false);
  }
  async abrir(ctx) {
    if (!G.fetch || !ctx.decodeAudioData) return false;
    const r = await G.fetch('audio/centelhas.wav?v=1');
    if (!r.ok) return false;
    const wav = await ctx.decodeAudioData(await r.arrayBuffer());
    const d = wav.getChannelData(0), escala = wav.sampleRate / 32000, prontos = {};
    for (const [k, [a, n]] of Object.entries(trechos)) {
      const inicio = Math.round(a * escala), fim = Math.round((a + n) * escala);
      if (fim > d.length + 1 || !Number.isFinite(fim)) return false;
      const b = ctx.createBuffer(1, fim - inicio, wav.sampleRate);
      b.copyToChannel(d.subarray(inicio, fim), 0);
      prontos['fx/' + k] = [b];
    }
    if (this.s.ctx !== ctx || ctx.state === 'closed') return false;
    Object.assign(this.s.b, prontos);
    this.pronta = true;
    return true;
  }
  // As nuvens de tropas partilham o mesmo orçamento. Reservar quatro vozes para finais e defesa.
  emitir(k, v, r = 1, pos, intervalo = .06, prioridade = false) {
    const s = this.s, t = s.ctx.currentTime;
    if (!this.pronta || this.vozes >= (prioridade ? 16 : 12) ||
        t < (this.atras[k] || 0) || s.mudo || s.pf.som === 0) return;
    const op = { i: 0, fixo: 1, v, r, w: prioridade ? .13 : .055 };
    const fonte = pos && Number.isFinite(pos.x) && Number.isFinite(pos.z)
      ? s.em('fx/' + k, pos.x, pos.z, op) : s.toca('fx/' + k, op);
    if (!fonte) return;
    this.atras[k] = t + intervalo;
    this.vozes++;
    fonte.onended = () => { this.vozes--; };
  }
  evento(e, b) {
    if (!this.pronta) return;
    // Com o par original + gravação ativo, não empilhar uma terceira voz no mesmo evento.
    // Os sinais exclusivos da cena e as técnicas de povo seguem disponíveis.
    if (this.s.amostras && !cena.has(e.t) && !(e.t === 'golpe' && e.k === 'povo')) return;
    const ac = b && b.her && b.her.ac, id = ac && ac.d && ac.d.id;
    switch (e.t) {
      case 'golpe': {
        const tabela = e.k === 'povo' ? raciais : e.k === 'tec' ? tecnicas : null;
        const q = tabela && e.d && tabela[e.d.id];
        if (q) this.emitir(...q);
        break;
      }
      case 'corte': {
        // Os sopros gravados já estão na trilha da arma. Reservar o centro para o contato.

        const leve = e.arma === 'adagas', forte = e.k !== 'n';
        const r = [1, .92, 1.08, .97][this.turno++ % 4];
        const k = leve ? 'faca' : e.arma === 'alabarda' && !e.g ? 'ponta' : 'lamina';
        // No giro, intercalar sopros curtos evita repetir o assobio da lâmina em cada volta.
        this.emitir(e.g && (this.turno & 1) ? 'ponta' : k,
          e.g ? .21 : forte ? .37 : .31, r * (e.g ? .76 : leve ? 1.08 : .89), null, .078);
        break;
      }
      case 'especial':
        this.emitir(e.d.id === 'cortes' ? 'sombra' : 'carga', .57, 1, null, .2, true);
        break;
      // Estes sinais partem do quadro que desenha o efeito, inclusive durante a câmera lenta.
      case 'abriuPortas': this.emitir('portal', .52, 1.12, null, .3, true); break;
      case 'portaDisparou': this.emitir('faca', .48, 1.25 - e.i * .055, e, .065); break;
      case 'ergueuLamina': this.emitir('brasa', .58, .87, null, .2, true); break;
      case 'impacto': {
        if (e.vis === 'lamina') this.emitir('estouro', .82, .72, e, .2, true);
        else if (e.vis === 'espinhos') this.emitir('ocaso', .77, .73, e, .2, true);
        else if (e.vis === 'gancho') this.emitir('recolher', .61, 1.15, e);
        else if (e.vis === 'fumaca') this.emitir('vulto', .6, .73, e);
        else if (e.vis === 'sucata') this.emitir('elos', .43, .78, e);
        else if (e.vis === 'lanca') this.emitir('aparo', .26, 1.22, e, .072);
        else if (e.vis === 'raposa') this.emitir('brasa', .31, 1.8, e, .14);
        else if (e.vis === 'estilhaco') this.emitir('cacos', .36, 1.42, e, .14);
        else if (id === 'cortes') {
          if (e.forca > 1) this.emitir('ocaso', .82, .89, e, .16, true);
          else this.emitir(this.turno++ % 2 ? 'ponta' : 'faca', .32, 1.12 + .14 * (this.turno % 3), e, .075);
        } else if (e.gelo) this.emitir(e.forca >= .5 ? 'gelo' : 'cacos', .4, e.forca >= .5 ? .92 : 1.38, e, .15);
        else if (e.fogo || id === 'giro') this.emitir('estouro', e.forca >= .5 ? .61 : .35, e.forca >= 1 ? .88 : 1.23, e, .17);
        else if (e.forca >= .5) this.emitir('tranco', .48, .87, e);
        break;
      }
      case 'tiro': if (e.vis === 'faca') this.emitir('ponta', .4, 1.29, null, .085); break;
      case 'orbitais': this.emitir('cacos', .47, .89); break;
      case 'raio': this.emitir('raio', .62, 1.03, e, .115); break;
      case 'chamas': this.emitir('brasa', .31, 1.35, e, .38); break;
      case 'sede': this.emitir('sombra', .32, .83); break;
      case 'aparo': this.emitir('aparo', .68, 1, null, .09, true); break;
      case 'perfeita': this.emitir('sombra', .44, 1.37, null, .2, true); break;
      case 'esquiva': this.emitir('ponta', .26, .7); break;
      case 'bloq': case 'defesa': this.emitir('guarda', .4, 1.18, e, .125); break;
      case 'postura': case 'escudo': this.emitir('tranco', .54, .77, e, .2); break;
      case 'dobra': this.emitir('lamina', .43, 1.43); break;
      case 'cura': case 'fonte': case 'bencao': case 'abencoado': this.emitir('luz', .35, 1.14, e, .52); break;
      case 'capturada': case 'chamaCheia': this.emitir('brasa', .45, .94, e, .32); break;
      case 'selo': case 'subir': case 'descer': this.emitir('portal', .39, 1.47, null, .55); break;
      case 'puxou': case 'sucata': this.emitir('recolher', .47, .91); break;
      case 'rugido': case 'berro': this.emitir('fera', .76, e.t === 'rugido' ? .78 : 1.25, e, 1.4, true); break;
      case 'decolou': case 'rasou': this.emitir('asa', .56, .74, e, .32); break;
      case 'travou': case 'tombou': case 'trombou': this.emitir('tranco', .66, .65, e, .25); break;
      case 'sopro':
        if (e.e.tipo === 'corrente') this.emitir('elos', .4, 1.06, e.e, .2);
        else if (e.e.tipo === 'dragao') this.emitir('fera', .36, 1.33, e.e, 1.6);
        break;
      case 'batida':
        if (e.dura || e.joga || e.corre) break;
        if (e.e.tipo === 'corrente') this.emitir('elos', .38, .83, e);
        else if (e.e.tipo === 'dragao') this.emitir('guarda', .48, .6, e, .26);
        else if (e.g.roxo) this.emitir('vulto', .38, .78, e, .24);
        break;
    }
  }
};
})(typeof window !== 'undefined' ? window : globalThis);
