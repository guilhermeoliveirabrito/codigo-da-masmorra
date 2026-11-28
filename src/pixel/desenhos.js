// Cada letra é uma cor de paleta.js e ponto é transparente.
// "quadros" são as versões de um desenho animado.

function palpebras(largura, altura, linha, colunas, cor = 's') {
  return Array.from({ length: altura }, (_, y) =>
    Array.from({ length: largura }, (_, x) => (y === linha && colunas.includes(x) ? cor : '.')).join('')
  );
}

export const GUARDA = {
  camadas: [
    [
      '................',
      '.......krk......',
      '......krRrk.....',
      '.....kkkkkk.....',
      '....kwwWwmmk....',
      '...kwwwwwwmnk...',
      '...knnnnnnnnk...',
      '...kmssssssmk...',
      '...kmskssksmk...',
      '...kmssSSssmk...',
      '....kmSSSSmk....',
      '..kkwwkkkkwwkk..',
      '.kwwmmkrrkmmwwk.',
      '.kmmnkrrrrknmmk.',
      '.kskkrrrrrrkksk.',
      '.kskrrryyrrrksk.',
      '..kkrrryyrrrkk..',
      '...kRrrrrrrRk...',
      '...kBBBBBBBBk...',
      '...kRrrrrrrRk...',
      '...knnkkkknnk...',
      '...kmnk..kmnk...',
      '...kmnk..kmnk...',
      '...kBBk..kBBk...',
      '..kBBBk..kBBBk..',
      '..kkkkk..kkkkk..',
    ],
    [
      '..............w.',
      '.............mwm',
      '.............kwk',
      '..............n.',
      '..............b.',
      '..............b.',
      '..............b.',
      '..............b.',
      '..............b.',
      '..............b.',
      '..............b.',
      '..............b.',
      '..............b.',
      '..............b.',
      '..............b.',
      '..............b.',
      '..............b.',
      '..............b.',
      '..............b.',
      '..............b.',
      '..............b.',
      '..............b.',
      '..............b.',
      '..............b.',
      '..............b.',
      '..............B.',
    ],
  ],
  rosto: [2, 1, 11, 11],
  piscada: palpebras(16, 26, 8, [6, 9]),
};

export const LIA = {
  camadas: [
    [
      '......kkkk......',
      '.....kglggk.....',
      '....kgllgggk....',
      '...kggyyyyggk...',
      '...kgyyyyyygk...',
      '...kgyssssygk...',
      '..ksgskssksgsk..',
      '...kgsssSssgk...',
      '....kGssssGk....',
      '...kGgkkkkgGk...',
      '..kGggbBBbggGk..',
      '.kGgggbbbbgggGk.',
      '.kGggkbbbbkggGk.',
      '.ksGgkbbbbkgGsk.',
      '.kskGkByyBkGksk.',
      '..kkGgbbbbgGkk..',
      '...kGgbbbbgGk...',
      '...kGggggggGk...',
      '...kGGggggGGk...',
      '....kBBkkBBk....',
      '....kBBkkBBk....',
      '....kbBkkbBk....',
      '...kbbBkkbbBk...',
      '...kkkkkkkkkk...',
    ],
    [
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '..............B.',
      '..............tB',
      '..............tB',
      '..............tB',
      '..............tB',
      '..............tB',
      '..............tB',
      '..............tB',
      '..............B.',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  ],
  rosto: [2, 0, 12, 12],
  piscada: palpebras(16, 24, 6, [6, 9]),
};

export const TOM = {
  camadas: [
    [
      '........kk......',
      '.......kpqk.....',
      '......kppqk.....',
      '......kpYpPk....',
      '.....kpppppPk...',
      '....kppppppPPk..',
      '..kPPPPPPPPPPPk.',
      '...kssssssssk...',
      '...kssksskssk...',
      '...kWwsSSswWk...',
      '...kWwwwwwwWk...',
      '..kpkWwwwwWkpk..',
      '.kppkWwwwwWkppk.',
      '.kpppkWwwWkpppk.',
      '.kspppkWWkpppsk.',
      '..kpppyyyypppk..',
      '..kPppppppppPk..',
      '..kPpqppppppPk..',
      '.kPPppqpppppPPk.',
      '.kPPPppppppPPPk.',
      '.kkPPPPPPPPPPkk.',
      '...kkBBkkBBkk...',
      '....kkk..kkk....',
      '................',
    ],
    [
      '................',
      '................',
      '.c..............',
      'cCc.............',
      '.c..............',
      '.b..............',
      '.b..............',
      '.b..............',
      '.b..............',
      '.b..............',
      '.b..............',
      '.b..............',
      '.b..............',
      '.b..............',
      '.b..............',
      '.b..............',
      '.b..............',
      '.b..............',
      '.b..............',
      '.b..............',
      '.b..............',
      '.b..............',
      '.B..............',
      '................',
    ],
  ],
  rosto: [2, 2, 12, 12],
  piscada: palpebras(16, 24, 8, [6, 9]),
};

const SUPORTE_DA_TOCHA = [
  '.kBBBBk.',
  '.kbbbbk.',
  '..kbbk..',
  '..kbbk..',
  'nnkbbknn',
  '..kbbk..',
  '...kk...',
];

export const TOCHA = {
  quadros: [
    [
      [
        '...y....',
        '..yYy...',
        '..yYYy..',
        '.oyWYyo.',
        '.oyWWyo.',
        '.ooyyoo.',
        '..oooo..',
        ...SUPORTE_DA_TOCHA,
      ],
    ],
    [
      [
        '....y...',
        '...yYy..',
        '..yYYy..',
        '.oyYWyo.',
        '.oyWWyo.',
        '.ooyyoo.',
        '..oooo..',
        ...SUPORTE_DA_TOCHA,
      ],
    ],
  ],
};

// as mesmas tochas com fogo mágico (item da loja)
const FOGO_AZUL = { y: 'c', Y: 'w', o: 'C' };
export const TOCHA_AZUL = {
  quadros: TOCHA.quadros.map((camadas) =>
    camadas.map((camada) => camada.map((linha) => linha.replace(/[yYo]/g, (cor) => FOGO_AZUL[cor])))
  ),
};

export const TOCHA_APAGADA = {
  camadas: [
    [
      '........',
      '....n...',
      '...n....',
      '....n...',
      '..kOOk..',
      '.kOBOOk.',
      '..kkkk..',
      ...SUPORTE_DA_TOCHA,
    ],
  ],
};

export const CHAVE = {
  camadas: [
    [
      '.kkk.........',
      'kyYyk........',
      'kY.ykkkkkkkkk',
      'kyyyyyyyyyyyk',
      '.kkkkkkykkyk.',
      '.......kk.kk.',
    ],
  ],
};

export const PEDRA = {
  camadas: [
    [
      '.....kkkkkk.....',
      '...kkwwwmmmkk...',
      '..kwwmmmmmmnnk..',
      '.kmmmmmmmmnnnnk.',
      '.kNmmmmmnnnnNNk.',
      '..kNNnnnnnNNNk..',
      '...kkkkkkkkkk...',
      '..CCccCCCCccCC..',
    ],
  ],
};

export const BAU_FECHADO = {
  camadas: [
    [
      '................',
      '................',
      '..kkkkkkkkkkkk..',
      '.kBbbbbbbbbbbBk.',
      '.kbBBBBBBBBBBbk.',
      'kkkkkkkkkkkkkkkk',
      'kbnnnnnyynnnnnbk',
      'kbBBbBBkkBBbBBbk',
      'kbBBbBByyBBbBBbk',
      'kbBBbBBBBBBbBBbk',
      'kbBBbBBBBBBbBBbk',
      'kkkkkkkkkkkkkkkk',
    ],
  ],
};

export const ALAVANCA_CIMA = {
  camadas: [
    [
      '..kk....',
      '.krrk...',
      '.krRk...',
      '..kmk...',
      '...kmk..',
      '.kknnkk.',
      'kmnNNnmk',
      '.kknnkk.',
      '........',
      '........',
      '........',
      '........',
      '........',
    ],
  ],
};

export const ALAVANCA_BAIXO = {
  camadas: [
    [
      '........',
      '........',
      '........',
      '........',
      '........',
      '.kknnkk.',
      'kmnNNnmk',
      '.kknnkk.',
      '...kmk..',
      '..kmk...',
      '.krrk...',
      '.krRk...',
      '..kk....',
    ],
  ],
};

// bichinhos da loja: o gato sentado (o rabo mexe) e a gosminha
const CORPO_DO_GATINHO = [
  '.k....k....',
  'kok..kok...',
  'kookkook...',
  'koooooook..',
  'kWkooWkok..',
  'koooqoook..',
  '.kooooook..',
];
export const GATINHO = {
  quadros: [
    [[...CORPO_DO_GATINHO, '..kottok...', '.kootttok.H', '.koHtttHokH', '.koHtttHokH', '.koooooookH', '.kOkkkkOkHH', '..k....k...']],
    [[...CORPO_DO_GATINHO, '..kottok..H', '.kootttok.H', '.koHtttHokH', '.koHtttHok.', '.koooooook.', '.kOkkkkOkHH', '..k....k...']],
  ],
};

// o primo do Bugado, prêmio da toca: igual a ele, só que pequeno e sem vontade de quebrar nada
export const BUGADINHO = {
  camadas: [
    [
      'k........k',
      'kk.kkkk.kk',
      'klkllllklk',
      '.kllllllk.',
      '.klYllYlk.',
      '.kllkkllk.',
      '..kllllk..',
      '.kBbbbbBk.',
      '.kBbyybBk.',
      '..kk..kk..',
    ],
  ],
};

export const GOSMINHA = {
  camadas: [['...kkkk...', '.kkllllkk.', 'klWllllllk', 'kWlkllkllk', 'kllkllkllk', 'klllllllGk', 'kggggggggk', '.kkkkkkkk.']],
};

// esconderijos dos segredos (ver components/Segredo.jsx)
export const VASO = {
  camadas: [['...kkk...', '..kTbBk..', '..kkkkk..', '.kbTbbBk.', 'kbTTbbbBk', 'kbTbbbbBk', 'kbbbbbBBk', 'kBbbbBBBk', '.kBBBBBk.', '..kkkkk..']],
};

export const VASO_QUEBRADO = {
  camadas: [['.........', '.........', '.........', '.........', '.........', '.........', '..k...k..', '.kbk.kTbk', 'kbTbkkbBk', '.kkk..kk.']],
};

export const TIJOLO_SOLTO = {
  camadas: [
    [
      '.kkkkkkkkkkkkkk.',
      'knnnnnnnnnnnnnnk',
      'kNNNNNNNdNNNNNNk',
      'kNNdNNNNNdNNNNNk',
      'kNNNNNNNNNdNNNNk',
      'kNNNNNNNNNNNNNNk',
      'kddddddddddddddk',
      '.kkkkkkkkkkkkkk.',
    ],
  ],
};

export const BURACO = {
  camadas: [
    [
      '.dddddddddddddd.',
      'dkkkkkkkkkkkkkkd',
      'dkkkkkkkkkkkkkkd',
      'dkkkkkkkkkkkkkkd',
      'dkkkkkkkkkkkkkkd',
      'dkkkkkkkkkkkkkkd',
      'dkkkkkkkkkkkkkkd',
      '.dddddddddddddd.',
    ],
  ],
};

export const CAVEIRA = {
  camadas: [['..kkkkk..', '.kwWWWwk.', 'kwWWWWWwk', 'kwkkWkkwk', 'kwkkWkkwk', 'kwwWkWwwk', '.kwwwwwk.', '..kwkwk..']],
};

export const COGUMELO = {
  camadas: [['..kkkk..', '.krWrrk.', 'krrrrWrk', 'kWrrrrrk', '.kkkkkk.', '..ktTk..', '..ktTk..', '..kkkk..']],
};

// o ratinho pisca lá de dentro
export const TOCA = {
  camadas: [['...kkk...', '..kkkkk..', '.kkkkkkk.', '.kkWkWkk.', 'kkkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkk']],
  piscada: ['.........', '.........', '.........', '...k.k...', '.........', '.........', '.........'],
};

export const GARRAFA = {
  camadas: [['...kk...', '..kTTk..', '..kbbk..', '.kCcCCk.', 'kCcWCCCk', 'kCcCCCCk', 'kCCCCCCk', '.kkkkkk.']],
};

// Caça aos bugs: o goblin Bugado, rindo e bravo (quando consertam o bug dele)
const TOPO_DO_BUGADO = [
  '................',
  '.....kkkkkk.....',
  'k...kllllllk...k',
  'kk.klllllllgk.kk',
  'klkllllllllgklgk',
  '.klgllllllllgkk.',
];
const CORPO_DO_BUGADO = [
  '...kkBBBBBBkk...',
  '..kBBbbbbbbBBk..',
  '.klkBbbbbbbBklk.',
  '.kllkBbyybBkllk.',
  '..kkkBbbbbBkkk..',
  '....kBBkkBBk....',
  '....kggk.kggk...',
  '...kkkk..kkkk...',
];
export const BUGADO = {
  camadas: [
    [
      ...TOPO_DO_BUGADO,
      '..kgkkllllkkgk..',
      '..klYklllkYkgk..',
      '..klkklllkkkgk..',
      '..klllllllllgk..',
      '..kllkWkWkllgk..',
      '...klkkkkkkgk...',
      '....kgggggggk...',
      ...CORPO_DO_BUGADO,
    ],
  ],
};
export const BUGADO_BRAVO = {
  camadas: [
    [
      ...TOPO_DO_BUGADO,
      '..kgrkllllkrgk..',
      '..klkYklllYkgk..',
      '..klkklllkkkgk..',
      '..klllllllllgk..',
      '..klllkkkkllgk..',
      '...klkWWWWkgk...',
      '....kgggggggk...',
      ...CORPO_DO_BUGADO,
    ],
  ],
};

// ícones das salas no mapa
export const PLACA_PEQUENA = {
  camadas: [['kkkkkkkkkkkkkk', 'ktttttttttttTk', 'ktkkkkktkkkkTk', 'ktttttttttttTk', 'ktkkkktkkkkkTk', 'kTTTTTTTTTTTTk', 'kkkkkkbbkkkkkk', '......bB......', '......bB......', '......bB......', '.....kbBk.....']],
};

export const CRACHA = {
  camadas: [['.....kkkk.....', '.....kmmk.....', '..kkkkmmkkkk..', '.kwwwwwwwwwwk.', '.kwsskwwwwwwk.', '.kwsskwkkkkwk.', '.kwyykwwwwwwk.', '.kwyykwkkkwwk.', '.kwwwwwwwwwwk.', '.kCCCCCCCCCCk.', '..kkkkkkkkkk..']],
};

export const PONTE_PEQUENA = {
  camadas: [['k............k', 'kk..........kk', 'kmk........kmk', 'k.mk......km.k', 'k..mk....km..k', 'kkkkkkkkkkkkkk', 'kbTbkbTbkbTbbk', 'kBbBkBbBkBbBBk', 'kkkkkkkkkkkkkk', '.k..........k.', '.k..........k.']],
};

export const CABECA_DE_DRAGAO = {
  camadas: [['..k......k......', '.kBk....kBk.....', '.kBBk..kBBk.....', '..kRRkkRRk......', '.kRRRRRRRRkkk...', 'kRRYYkRRRRRRRk..', 'kRRYkkRRRRRRRRk.', 'kRRRRRRRRRRkkRk.', '.kRRRRRRRRRRRRk.', '..kRWRWRWRWRRk..', '...kkkkkkkkkk...']],
};

// parede do mapa com uma rachadura: a luz que vaza é de uma sala secreta
export const PAREDE_RACHADA = {
  camadas: [
    [
      'kkkkkkkkkkkkkkkk',
      'kmnnnnnkmnnnnnnk',
      'knNNNNNknNNyNNNk',
      'kkkkkkkkkkkykkkk',
      'kmnnkmnnnnyknnnk',
      'knNNknNNNykkNNNk',
      'kkkkkkkkykkkkkkk',
      'kmnnnnnykmnnnnnk',
      'knNNNNykknNNNNNk',
      'kkkkkkykkkkkkkkk',
      'kmnnkmynnnnkmnnk',
      'kkkkkkkkkkkkkkkk',
    ],
  ],
};

// a peça que não está no livro: um arco roxo que dá numa sala secreta
export const PASSAGEM = {
  camadas: [
    [
      '....kkkk....',
      '..kkqqqqkk..',
      '.kqpPPPPpqk.',
      '.kpPkkkkPpk.',
      'kqPkkckkkPqk',
      'kpPkkkkkkPpk',
      'kpPkkkkckPpk',
      'kpPkckkkkPpk',
      'kpPkkkkkkPpk',
      'kpPkkkkkkPpk',
      'kqPkkkkkkPqk',
      'kkkkkkkkkkkk',
    ],
  ],
};

// espelho de moldura dourada, ícone da sala secreta no mapa
export const ESPELHO = {
  camadas: [
    [
      '....kkkkkk....',
      '..kkyyyyyykk..',
      '.kyywwwwwwyyk.',
      '.kywWwwwwwmyk.',
      'kyywWwwwwmmyyk',
      'kywwWwwwmmwwyk',
      'kywwwwwmmwwwyk',
      'kywwwwmmwwwwyk',
      'kywwwmmwwwwwyk',
      'kyywmmwwwwwyyk',
      '.kywwwwwwwwyk.',
      '.kyywwwwwwyyk.',
      '..kkyyyyyykk..',
      '....kkyykk....',
      '...kkyyyykk...',
      '..kkkkkkkkkk..',
    ],
  ],
};

// moeda do placar e da loja
export const MOEDA = {
  camadas: [['..kkkk..', '.kYYYyk.', 'kYWYyyok', 'kYYyoyok', 'kYyyoyok', 'kYyyyyok', '.kyyyok.', '..kkkk..']],
};

export const BAU = {
  camadas: [
    [
      '..kkkkkkkkkkkk..',
      '.kBbbbbbbbbbbBk.',
      '.kBnnnnnnnnnnBk.',
      '.kkkkkkkkkkkkkk.',
      '.kyYyYyyYyYyYyk.',
      'kyYyyWyyyyWyyYyk',
      'kkkkkkkkkkkkkkkk',
      'kbBBbBBkkBBbBBbk',
      'kbnnnnnyynnnnnbk',
      'kbBBbBBkkBBbBBbk',
      'kbBBbBBBBBBbBBbk',
      'kkkkkkkkkkkkkkkk',
    ],
  ],
};

export const ICONES = {
  rodar: ['x......', 'xxx....', 'xxxxx..', 'xxxxxxx', 'xxxxx..', 'xxx....', 'x......'],
  cadeado: ['..xxx..', '.x...x.', '.x...x.', 'xxxxxxx', 'xxx.xxx', 'xxx.xxx', 'xxxxxxx'],
  feito: ['.......x', '......xx', '.....xx.', 'x...xx..', 'xx.xx...', '.xxx....', '..x.....'],
  livro: ['.xxx.xxx.', 'x...x...x', 'x...x...x', 'x...x...x', 'x...x...x', 'xxxxxxxxx'],
  web: ['xxxxxxxxx', 'x.......x', 'x.......x', 'x.......x', 'xxxxxxxxx', '....x....', '..xxxxx..'],
  mobile: ['xxxxx', 'x...x', 'x...x', 'x...x', 'x...x', 'xxxxx', 'xx.xx', 'xxxxx'],
  menu: ['xxxxxxx', '.......', 'xxxxxxx', '.......', 'xxxxxxx'],
  voltar: ['...x...', '..xx...', '.xxxxxx', 'xxxxxxx', '.xxxxxx', '..xx...', '...x...'],
  estrela: ['...x...', '...x...', '..xxx..', 'xxxxxxx', '.xxxxx.', '..xxx..', '.xx.xx.', 'x.....x'],
  som: ['...x....', '..xx..x.', 'xxxx...x', 'xxxx.x.x', 'xxxx...x', '..xx..x.', '...x....'],
  mudo: ['...x....', '..xx....', 'xxxx.x.x', 'xxxx..x.', 'xxxx.x.x', '..xx....', '...x....'],
  trofeu: ['xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...', '..xxx..', '.xxxxx.'],
  coracao: ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'],
  cursor: ['x.....', 'xx....', 'xxx...', 'xxxx..', 'xxxxx.', 'xxxx..', 'xxx...', 'xx....', 'x.....'],
  engrenagem: ['...x.x...', '.x.xxx.x.', '..xxxxx..', 'xxxx.xxxx', '.xx...xx.', 'xxxx.xxxx', '..xxxxx..', '.x.xxx.x.', '...x.x...'],
  pergunta: ['.xxxx.', 'xx..xx', '....xx', '...xx.', '..xx..', '..xx..', '......', '..xx..'],
  chama: ['...x...', '...xx..', '..xxx..', '.xxxxx.', '.xx.xxx', 'xx...xx', 'xx...xx', '.xx.xx.', '..xxx..'],
  nota: ['....xxx', '...xxxx', '...xx.x', '...x...', '...x...', '.xxx...', 'xxxx...', '.xx....'],
  compartilhar: ['...x...', '..xxx..', '.x.x.x.', '...x...', 'x..x..x', 'x.....x', 'x.....x', 'xxxxxxx'],
  pular: ['x...x...x', 'xx..xx..x', 'xxx.xxx.x', 'xxxxxxxxx', 'xxx.xxx.x', 'xx..xx..x', 'x...x...x'],
  lupa: ['..xxx...', '.x...x..', 'x.....x.', 'x.....x.', 'x.....x.', '.x...x..', '..xxxxx.', '.....xxx', '......xx'],
};

// andando de lado, virados pra direita (pra esquerda o css espelha)
// nos quadros de passo o corpo desce 1 pixel
function andando(largura, partes) {
  const vazia = '.'.repeat(largura);
  return partes.map(({ cima, baixo, passo }) => [[...(passo ? [vazia] : []), ...cima, ...baixo]]);
}

const CABECA_DA_LIA = [
  '......kkkk......',
  '.....kgllgk.....',
  '....kgglllgk....',
  '...kGggggyyyk...',
  '...kGgggyyyyyk..',
  '...kGggyysssk...',
  '...kGggysskssk..',
  '...kGGgsssssk...',
  '....kGGksSSk....',
];

const CORPO_DA_LIA = {
  bracoNaFrente: [
    '...kGGgkkkkk....',
    '..kGgggbBgk.....',
    '..kGggbbbggk....',
    '.kGgggbbbkgsk...',
    '.kGggkbbbbkssk..',
    '.kGggkByyBBkk...',
    '..kGgkbbbbk.....',
    '..kGggbbbbk.....',
    '..kGgggggggk....',
    '...kGGgggGGk....',
  ],
  bracoNoMeio: [
    '...kGGgkkkkk....',
    '..kGgggbBBbk....',
    '..kGggbbgggk....',
    '.kGgggbbgggk....',
    '.kGggkbbgggk....',
    '.kGggkByksskk...',
    '..kGgkbbkssk....',
    '..kGggbbbkk.....',
    '..kGgggggggk....',
    '...kGGgggGGk....',
  ],
  bracoAtras: [
    '...kGGgkkkkk....',
    '..kGgggbBBbk....',
    '.kgkggbbbbbk....',
    'kgggkgbbbbbk....',
    'ksskGkbbbbbk....',
    'kssGgkByyBBk....',
    '.kkGgkbbbbk.....',
    '..kGggbbbbk.....',
    '..kGgggggggk....',
    '...kGGgggGGk....',
  ],
};

const PERNAS_DA_LIA = {
  passo: [
    '....kBBkBBk.....',
    '...kBBk.kBBk....',
    '..kbbBk..kbbBk..',
    '..kkkkk..kkkkk..',
  ],
  juntas: [
    '....kBBBBk......',
    '....kBkBBk......',
    '...kOk.kBk......',
    '..kOOk.kbbBk....',
    '..kkk..kkkkk....',
  ],
};

export const LIA_ANDANDO = {
  quadros: andando(16, [
    { cima: [...CABECA_DA_LIA, ...CORPO_DA_LIA.bracoNaFrente], baixo: PERNAS_DA_LIA.passo, passo: true },
    { cima: [...CABECA_DA_LIA, ...CORPO_DA_LIA.bracoNoMeio], baixo: PERNAS_DA_LIA.juntas },
    { cima: [...CABECA_DA_LIA, ...CORPO_DA_LIA.bracoAtras], baixo: PERNAS_DA_LIA.passo, passo: true },
    { cima: [...CABECA_DA_LIA, ...CORPO_DA_LIA.bracoNoMeio], baixo: PERNAS_DA_LIA.juntas },
  ]),
};

const TOM_DE_LADO = [
  '..............c.',
  '..kk.........cCc',
  '.kpqk.........c.',
  '..kpqkk.......B.',
  '...kppqpk.....b.',
  '...kppYppkk...b.',
  '.kPPPPPPPPPPPkb.',
  '....kssssssk..b.',
  '....kssssksk..b.',
  '....kWwsssssk.b.',
  '....kWwwwwwk..b.',
  '...kpWwwwwwwk.b.',
  '..kppkWwwwwk..b.',
  '..kpppkWwwwkksbk',
  '..kpppkkWwkppssk',
];

// o roupão esconde as pernas: só os pés aparecem embaixo
const ROUPAO_DO_TOM = {
  passo: [
    '..kpppyyyyyk..b.',
    '..kPpppppppk..b.',
    '..kPppqppppk..b.',
    '.kPPPppqpppPk.b.',
    '.kPPPPPPPPPPk.B.',
    '.kkBBkkkkBBkk.B.',
    '..kkk....kkk..k.',
    '................',
  ],
  juntas: [
    '..kpppyyyyyk..b.',
    '..kPpppppppk..b.',
    '..kPppqppppk..b.',
    '..kPPppqpppk..b.',
    '...kPPppppPk..b.',
    '...kPPPPPPPk..B.',
    '....kkBBBkk...B.',
    '.....kkkkk....k.',
    '................',
  ],
};

export const TOM_ANDANDO = {
  quadros: andando(16, [
    { cima: TOM_DE_LADO, baixo: ROUPAO_DO_TOM.passo, passo: true },
    { cima: TOM_DE_LADO, baixo: ROUPAO_DO_TOM.juntas },
    { cima: TOM_DE_LADO, baixo: ROUPAO_DO_TOM.passo, passo: true },
    { cima: TOM_DE_LADO, baixo: ROUPAO_DO_TOM.juntas },
  ]),
};

const GUARDA_DE_LADO = [
  '..............w.',
  '.............mwm',
  '.......krk...kwk',
  '......krRrk...n.',
  '.....kkkkkkk..b.',
  '....kwwwWwmmk.b.',
  '...kwwwwwwwmnkb.',
  '...knnnnnnnnnkb.',
  '...knmmsssssk.b.',
  '...knmmssskskkb.',
  '...knmmsssssskb.',
  '....kmmSSSSSk.b.',
  '...kwwmkkkkk..b.',
  '..kwwmmkrrrk..b.',
  '..kmmnkrrrrrk.b.',
  '..kmmnkrrrrrkksk',
  '..kkkkrryyrrkssk',
  '...kkrrryyrrk.b.',
  '...kRrrrrrrRk.b.',
  '...kBBBBBBBBk.b.',
  '...kRrrrrrrRk.b.',
];

const PERNAS_DO_GUARDA = {
  passo: [
    '...knnkkkknk..b.',
    '..kmnk..kmnk..b.',
    '.kBBBk..kBBBk.B.',
    '.kkkkk..kkkkk.B.',
  ],
  juntas: [
    '...knnkkkknk..b.',
    '....kmnkmnk...b.',
    '....kNnkmnk...b.',
    '...kBBkkBBBk..b.',
    '...kkkkkkkkk..B.',
  ],
};

export const GUARDA_ANDANDO = {
  quadros: andando(16, [
    { cima: GUARDA_DE_LADO, baixo: PERNAS_DO_GUARDA.passo, passo: true },
    { cima: GUARDA_DE_LADO, baixo: PERNAS_DO_GUARDA.juntas },
    { cima: GUARDA_DE_LADO, baixo: PERNAS_DO_GUARDA.passo, passo: true },
    { cima: GUARDA_DE_LADO, baixo: PERNAS_DO_GUARDA.juntas },
  ]),
};

// Enfeites das salas, desenhados dentro do fundo da cena
export const ESTANDARTE = {
  camadas: [
    [
      'kmmmmmmmmmmk',
      'kwwwwwwwwwwk',
      '.kRrrrrrrRk.',
      '.kRrrrrrrRk.',
      '.kRrrYYrrRk.',
      '.kRryYYyrRk.',
      '.kRrrYYrrRk.',
      '.kRrrYYrrRk.',
      '.kRryyyyrRk.',
      '.kRrrYYrrRk.',
      '.kRrrrrrrRk.',
      '.kRrrrrrrRk.',
      '.kRrrrrrrRk.',
      '.kRrrRRrrRk.',
      '.kRrRkkRrRk.',
      '.kRRk..kRRk.',
      '.kRk....kRk.',
      '.kk......kk.',
    ],
  ],
};

export const BARRIL = {
  camadas: [
    [
      '..kkkkkkkk..',
      '.kOBBBBBBOk.',
      'kBbbbbbbbbBk',
      'knmmmmmmmmnk',
      'kBbbTbbbbbBk',
      'kBbbTbbbbbBk',
      'kBbbbbbbbbBk',
      'kBbbbbbbbbBk',
      'knmmmmmmmmnk',
      'kBbbbbbbbbBk',
      '.kBbbbbbbBk.',
      '..kkkkkkkk..',
    ],
  ],
};

export const CAIXOTE = {
  camadas: [
    [
      'kkkkkkkkkkkk',
      'kTbbbbbbbbTk',
      'kbkbbbbbbkbk',
      'kbbkbbbbkbbk',
      'kbbbkbbkbbbk',
      'kbbbbkkbbbbk',
      'kbbbkbbkbbbk',
      'kbbkbbbbkbbk',
      'kbkbbbbbbkbk',
      'kTbbbbbbbbTk',
      'kkkkkkkkkkkk',
    ],
  ],
};

export const CORRENTE = {
  camadas: [
    ['.n.', 'n.n', '.n.', '.m.', 'm.m', '.m.', '.n.', 'n.n', '.n.', '.m.', 'm.m', '.m.', '.n.', 'nkn', 'k.k', 'nkn'],
  ],
};

// o gato que passeia pelas salas de vez em quando
export const GATO = {
  quadros: [
    [[
      '.H........k...k',
      'HH........kokok',
      'HH........koook',
      '.HH.......kokok',
      '..kkkkkkkkkooqk',
      '..kooHooHooottk',
      '..kooHooHookkkk',
      '..kottttttok...',
      '..OkkkkkkOkk...',
      '..kk.....kk....',
    ]],
    [[
      '..........k...k',
      '.H........kokok',
      'HH........koook',
      'HH........kokok',
      '.Hkkkkkkkkkooqk',
      '..kooHooHooottk',
      '..kooHooHookkkk',
      '..kottttttok...',
      '..kkOkkkOkkk...',
      '....kk..kk.....',
    ]],
    [[
      '.H........k...k',
      'HH........kokok',
      'HH........koook',
      '.HH.......kokok',
      '..kkkkkkkkkooqk',
      '..kooHooHooottk',
      '..kooHooHookkkk',
      '..kottttttok...',
      '..kOkkkkkkOk...',
      '...kk.....kk...',
    ]],
    [[
      '..........k...k',
      '.H........kokok',
      'HH........koook',
      'HH........kokok',
      '.Hkkkkkkkkkooqk',
      '..kooHooHooottk',
      '..kooHooHookkkk',
      '..kottttttok...',
      '..kkOkkkOkkk...',
      '....kk..kk.....',
    ]],
  ],
};

// fase 8: a gosma que persegue a turma e a ampulheta da grade
export const GOSMA = {
  quadros: [
    [
      [
        '................',
        '................',
        '.....kkkkkk.....',
        '...kkllllllkk...',
        '..klWWlllllllk..',
        '.klWllllllllllk.',
        '.klllkllllklllk.',
        '.klllkllllklllk.',
        '.klllllGGlllllk.',
        'kggggggggggggggk',
        'kGGGGGGGGGGGGGGk',
        '.kkkkkkkkkkkkkk.',
      ],
    ],
    [
      [
        '................',
        '................',
        '................',
        '....kkkkkkkk....',
        '..kkllllllllkk..',
        '.klWWlllllllllk.',
        'klWllkllllkllllk',
        'kllllkllllkllllk',
        'klllllGGlllllllk',
        'kggggggggggggggk',
        'kGGGGGGGGGGGGGGk',
        '.kkkkkkkkkkkkkk.',
      ],
    ],
  ],
};

export const AMPULHETA = {
  quadros: [
    [
      [
        'BbbbbbbbB',
        '.kWyyyyk.',
        '..kyyyk..',
        '...kyk...',
        '...kyk...',
        '..k...k..',
        '.k..y..k.',
        '.kyyyyyk.',
        'BbbbbbbbB',
      ],
    ],
    [
      [
        'BbbbbbbbB',
        '.kWyyyyk.',
        '..kyyyk..',
        '...kyk...',
        '...k.k...',
        '..k.y.k..',
        '.k.....k.',
        '.kyyyyyk.',
        'BbbbbbbbB',
      ],
    ],
  ],
};

// fase 9: o corvo mensageiro, pousado e voando
export const CORVO = {
  camadas: [
    [
      '...kkk......',
      '..kdddk.....',
      'yykdWdk.....',
      '..kdddkk....',
      '..kdndddk...',
      '.kddnnddk...',
      '.kdddnndkk..',
      '..kddddddkk.',
      '...kkdddddkk',
      '....kkkkk.kk',
      '.....y.y....',
    ],
  ],
};

export const CORVO_VOANDO = {
  quadros: [
    [
      [
        '.......kk.......',
        '......kddk......',
        '....kkdnnk......',
        '...kddnnk.......',
        'yykdddkk..kkk...',
        '..kdWddkkkddddk.',
        '...kdddddddddkk.',
        '....kkdddddkk...',
        '......kkkkk.....',
        '................',
      ],
    ],
    [
      [
        '................',
        '................',
        '................',
        '....kkk.........',
        'yykddddkkkkkkk..',
        '..kdWddddddddkk.',
        '...kddnnddddk...',
        '....kdnnnkkk....',
        '.....kdnk.......',
        '......kk........',
      ],
    ],
  ],
};

// fase 10: o Guardião, saindo da caverna
export const DRAGAO = {
  camadas: [
    [
      '..........................................kwkk..............',
      '.........................................kwwmwk.............',
      '........................................kwwmwwk......k......',
      '.......................................kwwmwwk......kwk.....',
      '.......................................kwmwwwk.....kwwwk....',
      '......................................kwmwwwwk...kkwwwwmk...',
      '.....................................kwmwwwwk...kmwwwwmwk...',
      '.................................kkkkkmwwwwmk..kmwwwwmwBBk..',
      '..........................kkkkkkkoooomwwwwmwk.kmwwwBBwkBBk..',
      '....................kkkkkkooooooooooooowwmwkkkmBBwwBBkkBBk..',
      '.................kkkooooooooooooooooooooowwkwmwBBwmBBkBBBBk.',
      '.............kkkkoooooooooooooooooooooooooowmwwBBmBBBBkkkk..',
      '..........kkkooooooooBBooooooooooooooooooooowwBBBBkkkkkrrrk.',
      '........kkrrRrrrrrRrrBBBBBrrrrRrrrrrRrrrrrRrwwwmwrrrrrRrrrk.',
      '.......krrrrrrrrrrrrrrrBBBBBBrrrrrrrrrrrrrrrwwmwrrrrrrrrrrk.',
      '......krrrrrrrrrrrrrrrrrrrBBBBBrrrrrrrrrrrrrrmwrrrrrrrrrrrk.',
      '.....krrrrrrrrrrrrrrrrrrYYkWYBBrrrrrrrrrrrrrrrrrrrrrrrrrrrk.',
      '....krrrrrRrrrrrRrrrrrRyYYkYYrrrrrRrrrrrRrrrrrRrrrrrRrrrrrk.',
      '...krrkkrrrrrrrrrrrrrrryYYkYYrrrrrrrrrrrrrrrrrrrrrrrrrrrrrk.',
      '..krrrrkrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrRRRRRRRRBBBBBk.',
      '.krrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrRRRRRRRBBBBBk.',
      '.kRrrrrrRrrrrrRrrrrrRrrrrrRrrrrrRrrrrrRrrrrrRrRRRRBRRBBBBBBk',
      '..kRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRBBBBBBk',
      '..kRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRBBBBBBk',
      '..kRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRBBBBBBk',
      '...kRRBRRRRRBRRRRRBRRRRRBRRRRRBRRRRRBRRRRRBRRRRRBRRRRBBBBBBk',
      '...kRROOOOOOOORRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRBBBBBBk',
      '....kRRRRRWRRROWOOOOOOOOOOORRRRRRRRRRRRRRRRRRRRRRRRRRBBBBBBk',
      '.....kRRRRRRRRRRRRRRWRRRRWROOOWOOOORRRRRRRRRRRRRRRRRRBBBBBBk',
      '......kRRRBRRRRRBRRRRRBRRRRRBRRRRRBRRRRRBRRRRRBRRRRRBBBBBBBk',
      '.......kRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRTTRRRRRRRRRRRRRBBBBBBk',
      '........kkkRRRRRRRRRRRRRRRRRRRRRRTTTTTTTRRRRRRRRRRRRRBBBBBBk',
      '...........kkkkkRRRRRRRRRRRRRRTTTTTTTTTTTRRRRRRRRRRRRBBBBBBk',
      '................kkkkkRRRRRBRRRSSSSSSSSSSSRRRBRRRRRBRRBBBBBBk',
      '.....................kkkkkkkkRTTTTTTTTTTTRRRRRRRRRRRRBBBBBBk',
      '............................kRTTTTTTTTTTTTRRRRRRRRRRRBBBBBBk',
      '............................kRRSSSSSSSSSSSRRRRRRRRRRRBBBBBBk',
      '............................kRBTTTTTTTTTTTBRRRRRBRRRRBBBBBBk',
      '............................kRRTTTTTTTTTTTTRRRRRRRRRRBBBBBBB',
      '............................kRRSSSSSSSSSSSSRRRRRRRRRRBBBBBBB',
      '............................kRRTTTTTTTTTTTTRRRRRRRRRRBBBBBBB',
      '............................kRRTTTTTTTTTTTTTRRBRRRRRBBBBBBBB',
      '...........................kRRRSSSSSSSSSSSSSRRRRRRRRRBBBBBBB',
      '...........................kRRRRTTTTTTTTTTTTRRRRRRRRRBBBBBBB',
      '...........................kRRRRTTTTTTTTTTTTTRRRRRRRRBBBBBBB',
      '...........................kRRRRSSSSSSSSSSSSSRRRRRBRRBBBBBBB',
    ],
  ],
};

export const DRAGAO_DORMINDO = {
  camadas: [
    [
      '..........................................kwkk..............',
      '.........................................kwwmwk.............',
      '........................................kwwmwwk......k......',
      '.......................................kwwmwwk......kwk.....',
      '.......................................kwmwwwk.....kwwwk....',
      '......................................kwmwwwwk...kkwwwwmk...',
      '.....................................kwmwwwwk...kmwwwwmwk...',
      '.................................kkkkkmwwwwmk..kmwwwwmwBBk..',
      '..........................kkkkkkkoooomwwwwmwk.kmwwwBBwkBBk..',
      '....................kkkkkkooooooooooooowwmwkkkmBBwwBBkkBBk..',
      '.................kkkooooooooooooooooooooowwkwmwBBwmBBkBBBBk.',
      '.............kkkkoooooooooooooooooooooooooowmwwBBmBBBBkkkk..',
      '..........kkkooooooooBBooooooooooooooooooooowwBBBBkkkkkrrrk.',
      '........kkrrRrrrrrRrrBBBBBrrrrRrrrrrRrrrrrRrwwwmwrrrrrRrrrk.',
      '.......krrrrrrrrrrrrrrrBBBBBBrrrrrrrrrrrrrrrwwmwrrrrrrrrrrk.',
      '......krrrrrrrrrrrrrrrrrrrBBBBBrrrrrrrrrrrrrrmwrrrrrrrrrrrk.',
      '.....krrrrrrrrrrrrrrrrrrrrrrrBBrrrrrrrrrrrrrrrrrrrrrrrrrrrk.',
      '....krrrrrRrrrrrRrrrrrBBBBBBBBrrrrRrrrrrRrrrrrRrrrrrRrrrrrk.',
      '...krrkkrrrrrrrrrrrrrrBrrrrrrBrrrrrrrrrrrrrrrrrrrrrrrrrrrrk.',
      '..krrrrkrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrRRRRRRRRBBBBBk.',
      '.krrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrRRRRRRRBBBBBk.',
      '.kRrrrrrRrrrrrRrrrrrRrrrrrRrrrrrRrrrrrRrrrrrRrRRRRBRRBBBBBBk',
      '..kRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRBBBBBBk',
      '..kRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRBBBBBBk',
      '..kRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRBBBBBBk',
      '...kRRBRRRRRBRRRRRBRRRRRBRRRRRBRRRRRBRRRRRBRRRRRBRRRRBBBBBBk',
      '...kRROOOOOOOORRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRBBBBBBk',
      '....kRRRRRWRRROWOOOOOOOOOOORRRRRRRRRRRRRRRRRRRRRRRRRRBBBBBBk',
      '.....kRRRRRRRRRRRRRRWRRRRWROOOWOOOORRRRRRRRRRRRRRRRRRBBBBBBk',
      '......kRRRBRRRRRBRRRRRBRRRRRBRRRRRBRRRRRBRRRRRBRRRRRBBBBBBBk',
      '.......kRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRTTRRRRRRRRRRRRRBBBBBBk',
      '........kkkRRRRRRRRRRRRRRRRRRRRRRTTTTTTTRRRRRRRRRRRRRBBBBBBk',
      '...........kkkkkRRRRRRRRRRRRRRTTTTTTTTTTTRRRRRRRRRRRRBBBBBBk',
      '................kkkkkRRRRRBRRRSSSSSSSSSSSRRRBRRRRRBRRBBBBBBk',
      '.....................kkkkkkkkRTTTTTTTTTTTRRRRRRRRRRRRBBBBBBk',
      '............................kRTTTTTTTTTTTTRRRRRRRRRRRBBBBBBk',
      '............................kRRSSSSSSSSSSSRRRRRRRRRRRBBBBBBk',
      '............................kRBTTTTTTTTTTTBRRRRRBRRRRBBBBBBk',
      '............................kRRTTTTTTTTTTTTRRRRRRRRRRBBBBBBB',
      '............................kRRSSSSSSSSSSSSRRRRRRRRRRBBBBBBB',
      '............................kRRTTTTTTTTTTTTRRRRRRRRRRBBBBBBB',
      '............................kRRTTTTTTTTTTTTTRRBRRRRRBBBBBBBB',
      '...........................kRRRSSSSSSSSSSSSSRRRRRRRRRBBBBBBB',
      '...........................kRRRRTTTTTTTTTTTTRRRRRRRRRBBBBBBB',
      '...........................kRRRRTTTTTTTTTTTTTRRRRRRRRBBBBBBB',
      '...........................kRRRRSSSSSSSSSSSSSRRRRRBRRBBBBBBB',
    ],
  ],
};

export const DRAGAO_BRAVO = {
  camadas: [
    [
      '..........................................kwkk..............',
      '.........................................kwwmwk.............',
      '........................................kwwmwwk......k......',
      '.......................................kwwmwwk......kwk.....',
      '.......................................kwmwwwk.....kwwwk....',
      '......................................kwmwwwwk...kkwwwwmk...',
      '.....................................kwmwwwwk...kmwwwwmwk...',
      '.................................kkkkkmwwwwmk..kmwwwwmwBBk..',
      '..........................kkkkkkkoooomwwwwmwk.kmwwwBBwkBBk..',
      '....................kkkkkkooooooooooooowwmwkkkmBBwwBBkkBBk..',
      '.................kkkooooooooooooooooooooowwkwmwBBwmBBkBBBBk.',
      '.............kkkkoooooooooooooooooooooooooowmwwBBmBBBBkkkk..',
      '..........kkkooooooooBBooooooooooooooooooooowwBBBBkkkkkrrrk.',
      '........kkrrRrrrrrRrrBBBBBrrrrRrrrrrRrrrrrRrwwwmwrrrrrRrrrk.',
      '.......krrrrrrrrrrrrrrrBBBBBBrrrrrrrrrrrrrrrwwmwrrrrrrrrrrk.',
      '......krrrrrrrrrrrrrrrrrrrBBBBBrrrrrrrrrrrrrrmwrrrrrrrrrrrk.',
      '.....krrrrrrrrrrrrrrrrrrYYkWYBBrrrrrrrrrrrrrrrrrrrrrrrrrrrk.',
      '....krrrrrRrrrrrRrrrrrRyYYkYYrrrrrRrrrrrRrrrrrRrrrrrRrrrrrk.',
      '...krrkkrrrrrrrrrrrrrrryYYkYYrrrrrrrrrrrrrrrrrrrrrrrrrrrrrk.',
      '..krrrrkrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrRRRRRRRRBBBBBk.',
      '.krrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrRRRRRRRBBBBBk.',
      '.kRrrrrrRrrrrrRrrrrrRrrrrrRrrrrrRrrrrrRrrrrrRrRRRRBRRBBBBBBk',
      '..kRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRBBBBBBk',
      '..kRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRBBBBBBk',
      '..kRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRBBBBBBk',
      '...kRRBRRRRRBRRRRRBRRRRRBRRRRRBRRRRRBRRRRRBRRRRRBRRRRBBBBBBk',
      '....kOOOOOOOOOOOOOOOkkkkRRRRRRRRRRRRRRRRRRRRRRRRRRRRRBBBBBBk',
      '....kOOOOOWOOOOWOOOOWOOOOWOOOOWOOOORRRRRRRRRRRRRRRRRRBBBBBBk',
      '....kOOOOOWOOOOWOOOOWOOOOWOOOOWOOOORRRRRRRRRRRRRRRRRRBBBBBBk',
      '....kOOOOOqqWqqqqWqqqqWqqqOWOOOOWOORRRRRBRRRRRBRRRRRBBBBBBBk',
      '....kOOOOOOqqqqqqqqqqqqqqRRRRRRRRRRRRRTTRRRRRRRRRRRRRBBBBBBk',
      '....kRRRRRRRRRRRRRRRRRRRRRRRRRRRRTTTTTTTRRRRRRRRRRRRRBBBBBBk',
      '.....kRRRRRRRRRRRRRRRRRRRRRRRRTTTTTTTTTTTRRRRRRRRRRRRBBBBBBk',
      '......kRBRRRRRBRRRRRBRRRRRBRRRSSSSSSSSSSSRRRBRRRRRBRRBBBBBBk',
      '.......kRRRRRRRRRRRRRRRRRRRRRRTTTTTTTTTTTRRRRRRRRRRRRBBBBBBk',
      '........kkkkRRRRRRRRRRRRRRRRRRTTTTTTTTTTTTRRRRRRRRRRRBBBBBBk',
      '............kkkkkkkkRRRRRRRRkRRSSSSSSSSSSSRRRRRRRRRRRBBBBBBk',
      '....................kkkkkkkkkRBTTTTTTTTTTTBRRRRRBRRRRBBBBBBk',
      '............................kRRTTTTTTTTTTTTRRRRRRRRRRBBBBBBB',
      '............................kRRSSSSSSSSSSSSRRRRRRRRRRBBBBBBB',
      '............................kRRTTTTTTTTTTTTRRRRRRRRRRBBBBBBB',
      '............................kRRTTTTTTTTTTTTTRRBRRRRRBBBBBBBB',
      '...........................kRRRSSSSSSSSSSSSSRRRRRRRRRBBBBBBB',
      '...........................kRRRRTTTTTTTTTTTTRRRRRRRRRBBBBBBB',
      '...........................kRRRRTTTTTTTTTTTTTRRRRRRRRBBBBBBB',
      '...........................kRRRRSSSSSSSSSSSSSRRRRRBRRBBBBBBB',
    ],
  ],
};
