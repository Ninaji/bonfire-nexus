// A cor vem do menu. O PNG fornece só a silhueta dentro do SVG de 48 × 48.
// O SVG vetorial continua visível durante a carga ou se a folha falhar.
(function (BT) {
  'use strict';
  if (!BT.ATLAS_ICONES || !window.CSS?.supports('mask', 'url("") center / 100% no-repeat fill-box')) return;

  const vetorial = BT.icone, folhas = new Map();
  const estilo = document.createElement('style');
  estilo.textContent = '.slot svg[data-arte]{transform:scale(1.12)}.ofuda svg[data-arte]{transform:scale(1.08)}';
  document.head.appendChild(estilo);

  function desenho({ src, size: [W, H], box: [x, y, w, h] }) {
    // O tamanho da máscara é relativo ao recorte. A posição usa só a sobra.
    const escala = 48 / Math.max(w, h);
    const pos = `${100 * x / (W - w)}% ${100 * y / (H - h)}%`;
    const tam = `${100 * W / w}% ${100 * H / h}%`;
    return `<rect x="${(48 - w * escala) / 2}" y="${(48 - h * escala) / 2}" width="${w * escala}" height="${h * escala}" stroke="none" fill="currentColor" style="mask:url('${src}') ${pos} / ${tam} no-repeat fill-box"/>`;
  }

  function carregar(src) {
    if (folhas.has(src)) return folhas.get(src);
    const imagem = new Image();
    const folha = { imagem, pronta: false, falhou: false };
    folhas.set(src, folha);
    function terminou(ok) {
      folha.pronta = ok;
      folha.falhou = !ok;
      for (const svg of document.querySelectorAll('svg[data-arte-pendente]')) {
        const chave = svg.dataset.artePendente;
        const arte = BT.ATLAS_ICONES[chave];
        if (arte?.src !== src) continue;
        if (ok) {
          svg.innerHTML = desenho(arte);
          svg.dataset.arte = chave;
        }
        delete svg.dataset.artePendente;
      }
    }
    imagem.crossOrigin = 'anonymous';
    imagem.onload = () => terminou(true);
    imagem.onerror = () => terminou(false);
    imagem.src = src;
    return folha;
  }

  BT.icone = function (k, classe, id) {
    const chave = id || k, arte = BT.ATLAS_ICONES[chave];
    const svg = vetorial(k, classe);
    if (!arte?.src) return svg;
    const folha = carregar(arte.src);
    if (folha.falhou) return svg;
    if (!folha.pronta) return svg.replace('<svg ', `<svg data-arte-pendente="${chave}" `);
    return `${svg.slice(0, svg.indexOf('>'))} data-arte="${chave}">${desenho(arte)}</svg>`;
  };
})(window.BT);

