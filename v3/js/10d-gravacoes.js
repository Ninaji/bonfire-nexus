// Gravações originais do Sound. O índice usa amostras mono, não milissegundos.
// A síntese continua disponível durante o carregamento e se a rede cair.
// O banco de música não participa da troca, mesmo quando usa a mesma percussão.
(function (BT) {
'use strict';
BT.gravacoes = async (som, ctx) => {
  try {
    const base = 'audio/gestos';
    const [idx, audio] = await Promise.all([fetch(base + '.json?v=3'), fetch(base + '.wav?v=3')]);
    if (!idx.ok || !audio.ok) return false;
    const { taxa, sons, total } = await idx.json();
    const onda = await ctx.decodeAudioData(await audio.arrayBuffer());
    const m = onda.sampleRate / taxa, mono = onda.getChannelData(0);
    if (!Number.isFinite(m) || Math.abs(total * m - mono.length) > 2) return false;
    const prontos = Object.create(null);
    for (const [id, trechos] of Object.entries(sons)) {
      prontos[id] = trechos.map(([i, n]) => {
        const ini = Math.round(i * m), fim = Math.round((i+n) * m);
        if (ini < 0 || fim <= ini || fim > mono.length + 1) throw Error(id);
        const b = ctx.createBuffer(1, fim-ini, onda.sampleRate);
        b.copyToChannel(mono.subarray(ini,fim), 0);
        return b;
      });
    }
    if (som.ctx !== ctx || ctx.state === 'closed') return false;
    // Estalo da síntese e corpo da gravação na mesma voz. Montar cada variação
    // uma única vez, depois que o repertório local estiver pronto. Sem duplicar eco ou panorâmica.
    const combinados = Object.create(null);
    som.mistura = function(id, alternativa) {
      const novo = prontos[id] || prontos[alternativa];
      if (!novo) return null;
      const original = this.b[id] || this.b[alternativa];
      if (!original?.length) return this.fila ? null : novo;
      if (combinados[id]?.base === original && combinados[id].n === original.length)
        return combinados[id].pares;
      const pares = Array.from({ length: Math.max(original.length, novo.length) }, (_, i) => {
        const tom = novo[i % novo.length];
        const P = original[i % original.length].getChannelData(0), Q = tom.getChannelData(0);
        const n = Math.max(P.length,Q.length);
        const clip=ctx.createBuffer(1,n,ctx.sampleRate), V=clip.getChannelData(0);
        // Soma direta 1 + 1. Manter a cauda mais longa, sem curva nem ganho adicional.
        for (let j=0;j<n;j++) V[j]=(P[j]||0)+(Q[j]||0);
        return clip;
      });
      combinados[id]={base:original,n:original.length,pares};
      return pares;
    };
    som.amostras = prontos;
    if (som.fun && prontos.cachoeira) {
      const anterior = som.fun;
      anterior.g.gain.setTargetAtTime(0, ctx.currentTime, .2);
      anterior.s.stop(ctx.currentTime + 1.4);
      som.fun = null;
      if (som.querFundo) som.fundo(som.querFundo);
    }
    return true;
  } catch (_) { return false; }
};
})(window.BT);
