// A origem de cada recorte é o canto superior esquerdo da folha. Todas as medidas são em pixels.
// "brasa" é a moeda. A bênção e o aço usam bencao_brasa e aco_brasa.
// "fio" é a melhoria da fogueira. A peça da forja usa forja_fio.
(function (BT) {
  'use strict';

  const icones = {};
  function folha(nome, size, recortes) {
    const src = 'icones/' + nome + '-tinta.png';
    const cols = 4, rows = recortes.length / cols;
    recortes.forEach(([chave, ...box], i) => {
      icones[chave] = { src, cols, rows, i, size, box };
    });
  }

  folha('tecnicas', [1448, 1086], [
    ['corte', 16, 27, 341, 341],
    ['giro', 385, 35, 332, 332],
    ['salto', 728, 14, 342, 342],
    ['lamina', 1095, 15, 345, 345],
    ['gancho', 31, 381, 334, 334],
    ['revoada', 379, 376, 337, 337],
    ['orbitais', 741, 386, 332, 332],
    ['sentenca', 1097, 372, 341, 341],
    ['passo', 19, 746, 337, 337],
    ['fumaca', 381, 735, 348, 348],
    ['leque', 748, 740, 314, 314],
    ['cortes', 1114, 758, 308, 308]
  ]);

  folha('povos', [1448, 1086], [
    ['jeito', 29, 59, 319, 319],
    ['raposa', 369, 51, 333, 333],
    ['sopro', 718, 28, 387, 387],
    ['planar', 1110, 17, 316, 382],
    ['noite', 7, 379, 361, 361],
    ['grito', 367, 384, 343, 343],
    ['luar', 722, 393, 356, 316],
    ['pedra', 1099, 390, 336, 336],
    ['chifre', 9, 720, 351, 351],
    ['asas', 368, 716, 348, 348],
    ['sucata', 722, 702, 373, 373],
    ['pegada', 1084, 734, 339, 339]
  ]);

  folha('bencaos', [1254, 1254], [
    ['bencao_brasa', 19, 13, 302, 302],
    ['rastro', 330, 38, 284, 284],
    ['lua', 651, 36, 272, 272],
    ['raio', 950, 10, 304, 304],
    ['petala', 20, 326, 298, 298],
    ['sede', 319, 319, 306, 306],
    ['seiva', 651, 345, 273, 273],
    ['espelho', 948, 329, 298, 298],
    ['vento', 13, 636, 295, 295],
    ['pesada', 328, 640, 291, 291],
    ['estandarte', 622, 624, 316, 316],
    ['duas', 949, 633, 296, 296],
    ['gelo', 3, 941, 309, 309],
    ['pressa', 314, 946, 299, 299],
    ['vida', 623, 931, 321, 321],
    ['fio', 959, 947, 295, 295]
  ]);

  folha('itens', [1254, 1254], [
    ['ambar', 13, 18, 305, 305],
    ['vela', 311, 3, 328, 328],
    ['cera', 635, 35, 295, 295],
    ['brasa', 945, 17, 309, 309],
    ['resina', 17, 352, 281, 281],
    ['toco', 321, 353, 287, 287],
    ['dobrado', 618, 359, 335, 270],
    ['lasca', 962, 349, 282, 282],
    ['pavio3', 9, 626, 309, 309],
    ['campeao', 326, 636, 298, 298],
    ['cavaleiro', 627, 624, 311, 311],
    ['sombra', 957, 647, 282, 282],
    ['chama', 5, 942, 309, 309],
    ['folego', 315, 945, 307, 307],
    ['bencao', 634, 950, 300, 300],
    ['volta', 945, 945, 309, 309]
  ]);

  folha('acos', [1448, 1086], [
    ['aco_dobra', 26, 25, 345, 345],
    ['aco_trovao', 387, 32, 329, 329],
    ['aco_inverno', 722, 28, 343, 343],
    ['aco_brasa', 1089, 26, 341, 341],
    ['aco_quebra', 18, 374, 355, 355],
    ['aco_ligeira', 382, 384, 326, 326],
    ['aco_sereno', 736, 380, 334, 334],
    ['aco_pavio', 1087, 371, 343, 343],
    ['aco_bocarra', 23, 744, 330, 330],
    ['aco_gato', 361, 720, 363, 363],
    ['forja_fio', 718, 727, 346, 346],
    ['couro', 1101, 736, 337, 337]
  ]);

  BT.ATLAS_ICONES = icones;
})(window.BT);
