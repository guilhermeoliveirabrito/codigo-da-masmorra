// As peças que o goblin quebra no bug do dia. Cada uma é um componente que funciona, num
// cenário que não aparece nas fases nem na caça: o gerador escolhe uma, sorteia os nomes
// e números (variaveis) e quebra de um jeito só. O roteiro é o que o teste faz com ela
// (clicar, esperar, trocar prop, responder o fetch). O que o código certo mostra depois de
// cada passo é o que o consertado também precisa mostrar, então nenhum resultado fica
// escrito aqui na mão. O código é o da Web; o do celular sai dele (celular.js).

const lista = (itens) => itens.map((item) => `'${item}'`).join(', ');

export const PECAS = [
  {
    id: 'estalagem',
    fase: 'placa',
    componente: 'Estalagem',
    arquivo: 'Estalagem.jsx',
    variaveis: {
      estalagem: ['Caneco de Ferro', 'Chaleira Torta', 'Grifo Cansado', 'Lua de Queijo', 'Ferradura Velha'],
      sopa: ['sopa de cebola', 'caldo de nabo', 'sopa de feijão', 'creme de abóbora', 'caldo de peixe'],
      quarto: [4, 6, 9, 15],
      recado: ['o quarto 3 é assombrado', 'café só até as nove', 'não dê comida pro grifo', 'cama de palha, sem reclamar'],
    },
    sobre: (v) => `O letreiro da estalagem ${v.estalagem} mostra o nome dela em maiúsculas, a sopa do dia e o preço do quarto.`,
    codigo: (v) => `const estalagem = '${v.estalagem}';
const sopa = '${v.sopa}';

export function Estalagem() {
  return (
    <div>
      <h2>{estalagem.toUpperCase()}</h2>
      {/* ${v.recado} */}
      <p>Sopa do dia: {sopa}</p>
      <p>Quarto: ${v.quarto} moedas por noite</p>
    </div>
  );
}
`,
  },
  {
    id: 'procurado',
    fase: 'placa',
    componente: 'Procurado',
    arquivo: 'Procurado.jsx',
    variaveis: {
      vilao: [
        ['Rato Rei', 'o ladrão de queijo'],
        ['Lodo Verde', 'a gosma que anda'],
        ['Bruxa Nena', 'a dona do caldeirão'],
        ['Barão Sombra', 'o que some no escuro'],
      ],
      recompensa: [150, 300, 500, 1000],
      recado: ['vivo, de preferência', 'cuidado: ele morde', 'visto pela última vez na cozinha', 'não aceite doces dele'],
    },
    sobre: (v) => `O cartaz mostra PROCURADO em maiúsculas, quem é ${v.vilao[0]} e quanto vale a recompensa.`,
    codigo: (v) => `const vilao = '${v.vilao[0]}';
const recompensa = ${v.recompensa};

export function Procurado() {
  const titulo = 'procurado';

  return (
    <div>
      <h2>{titulo.toUpperCase()}</h2>
      <p>{vilao}, ${v.vilao[1]}</p>
      {/* ${v.recado} */}
      <p>Recompensa: {recompensa} moedas</p>
    </div>
  );
}
`,
  },
  {
    id: 'alquimista',
    fase: 'crachas',
    componente: 'Alquimista',
    arquivo: 'Alquimista.jsx',
    variaveis: {
      frasco: [
        ['o', 'Tônico de urtiga'],
        ['a', 'Essência de vagalume'],
        ['o', 'Licor de raiz'],
        ['a', 'Gota de orvalho'],
      ],
      vida: [5, 7, 9, 12],
      cura: [3, 4, 6, 8],
      rotulo: ['Tomar em jejum.', 'Cheira a meia velha.', 'Pode deixar a língua azul.', 'Não dê pro gato.'],
    },
    sobre: (v) =>
      `A bancada do alquimista mostra ${v.frasco[0]} ${v.frasco[1]}: quem tem ${v.vida} de vida fica com ${v.vida + v.cura} depois de beber, e embaixo vai o rótulo.`,
    codigo: (v) => `function Frasco({ nome, cura, children }) {
  const vida = ${v.vida};

  return (
    <div>
      <h2>{nome}</h2>
      <p>Vida depois de beber: {vida + cura}</p>
      {children}
    </div>
  );
}

export function Alquimista() {
  return (
    <Frasco nome="${v.frasco[1]}" cura={${v.cura}}>
      <p>${v.rotulo}</p>
    </Frasco>
  );
}
`,
  },
  {
    id: 'calabouco',
    fase: 'crachas',
    componente: 'Calabouco',
    arquivo: 'Calabouco.jsx',
    variaveis: {
      presos: [
        ['Gigante', 'Menestrel'],
        ['Bruxo', 'Ferreiro'],
        ['Centauro', 'Padeiro'],
        ['Vampiro', 'Jardineiro'],
      ],
    },
    sobre: (v) => `O calabouço mostra cada preso e se ele está trancado. O ${v.presos[0]} continua preso; o ${v.presos[1]} já foi solto.`,
    codigo: (v) => `function Grade({ preso, trancada }) {
  return <p>{preso}: {trancada ? 'trancado' : 'livre'}</p>;
}

export function Calabouco() {
  return (
    <div>
      <Grade preso="${v.presos[0]}" trancada={true} />
      <Grade preso="${v.presos[1]}" trancada={false} />
    </div>
  );
}
`,
  },
  {
    id: 'catapulta',
    fase: 'alavanca',
    componente: 'Catapulta',
    arquivo: 'Catapulta.jsx',
    variaveis: {
      municao: [
        ['pedra', 'fogo'],
        ['repolho', 'abóbora'],
        ['lama', 'gelo'],
        ['sapato velho', 'balde de água'],
      ],
    },
    funcoes: ['disparar'],
    sobre: (v) => `Cada botão da catapulta chama o disparar com o que vai ser lançado: '${v.municao[0]}' ou '${v.municao[1]}'.`,
    codigo: (v) => `export function Catapulta({ disparar }) {
  return (
    <div>
      <button onClick={() => disparar('${v.municao[0]}')}>Lançar ${v.municao[0]}</button>
      <button onClick={() => disparar('${v.municao[1]}')}>Lançar ${v.municao[1]}</button>
    </div>
  );
}
`,
    roteiro: (v) => [{ clicar: `Lançar ${v.municao[0]}` }, { clicar: `Lançar ${v.municao[1]}` }],
  },
  {
    id: 'elevador',
    fase: 'alavanca',
    componente: 'Elevador',
    arquivo: 'Elevador.jsx',
    variaveis: { destino: ['Subir pra torre', 'Descer pro porão', 'Ir pro sótão'] },
    funcoes: ['fecharGrade', 'mover'],
    sobre: (v) => `O botão “${v.destino}” do elevador faz duas coisas: chama o fecharGrade e depois o mover.`,
    codigo: (v) => `function BotaoDeLatao({ texto, onClick }) {
  return <button onClick={onClick}>{texto}</button>;
}

export function Elevador({ fecharGrade, mover }) {
  function partir() {
    fecharGrade();
    mover();
  }

  return <BotaoDeLatao texto="${v.destino}" onClick={partir} />;
}
`,
    roteiro: (v) => [{ clicar: v.destino }],
  },
  {
    id: 'tesouraria',
    fase: 'tocha',
    componente: 'Tesouraria',
    arquivo: 'Tesouraria.jsx',
    variaveis: { saca: [5, 10, 25, 50] },
    sobre: (v) => `Cada carroça traz duas sacas de ${v.saca} moedas: descarregar uma carroça soma ${v.saca * 2} no cofre.`,
    codigo: (v) => `import { useState } from 'react';

export function Tesouraria() {
  const [moedas, setMoedas] = useState(0);

  function descarregar() {
    // uma saca e depois a outra
    setMoedas((atual) => atual + ${v.saca});
    setMoedas((atual) => atual + ${v.saca});
  }

  return (
    <div>
      <p>No cofre: {moedas} moedas</p>
      <button onClick={descarregar}>Descarregar carroça</button>
    </div>
  );
}
`,
    roteiro: () => [{ clicar: 'Descarregar carroça' }, { clicar: 'Descarregar carroça' }],
  },
  {
    id: 'diario',
    fase: 'tocha',
    componente: 'Diario',
    arquivo: 'Diario.jsx',
    variaveis: {
      heroina: [
        ['Lia', 'maga'],
        ['Bia', 'arqueira'],
        ['Nina', 'ladina'],
        ['Malu', 'bárbara'],
        ['Duda', 'druida'],
      ],
    },
    sobre: (v) => `O diário da ${v.heroina[0]} ganha experiência sem perder o resto, e o botão Meditar liga e desliga a meditação.`,
    codigo: (v) => `import { useState } from 'react';

export function Diario() {
  const [heroi, setHeroi] = useState({ nome: '${v.heroina[0]}', classe: '${v.heroina[1]}', experiencia: 0 });
  const [meditando, setMeditando] = useState(false);

  return (
    <div>
      <p>{heroi.nome}, a {heroi.classe}: {heroi.experiencia} de experiência</p>
      <p>{meditando ? 'Meditando em silêncio' : 'Pronta pra aventura'}</p>
      <button onClick={() => setHeroi({ ...heroi, experiencia: heroi.experiencia + 10 })}>Treinar</button>
      <button onClick={() => setMeditando(!meditando)}>Meditar</button>
    </div>
  );
}
`,
    roteiro: () => [{ clicar: 'Treinar' }, { clicar: 'Meditar' }, { clicar: 'Meditar' }, { clicar: 'Treinar' }],
  },
  {
    id: 'alforje',
    fase: 'tocha',
    componente: 'Alforje',
    arquivo: 'Alforje.jsx',
    variaveis: {
      itens: [
        [['ferradura'], 'cenoura', 'escova'],
        [['corda', 'apito'], 'lampião', 'cobertor'],
        [['maçã'], 'sela', 'balde'],
        [['sino'], 'pente', 'ferradura'],
      ],
    },
    sobre: () => 'Cada botão guarda um item no fim do alforje do cavalo, sem tirar o que já estava nele.',
    codigo: (v) => `import { useState } from 'react';

export function Alforje() {
  const [itens, setItens] = useState([${lista(v.itens[0])}]);

  function guardar(item) {
    setItens([...itens, item]);
  }

  return (
    <div>
      <p>No alforje: {itens.join(', ')}</p>
      <button onClick={() => guardar('${v.itens[1]}')}>Guardar ${v.itens[1]}</button>
      <button onClick={() => guardar('${v.itens[2]}')}>Guardar ${v.itens[2]}</button>
    </div>
  );
}
`,
    roteiro: (v) => [{ clicar: `Guardar ${v.itens[1]}` }, { clicar: `Guardar ${v.itens[2]}` }],
  },
  {
    id: 'medalha',
    fase: 'portoes',
    componente: 'Medalha',
    arquivo: 'Medalha.jsx',
    variaveis: {
      pontos: [
        [50, 200],
        [30, 100],
        [100, 300],
        [80, 250],
      ],
      nome: ['Grimbaldo', 'Tom', 'Rui', 'Otto', 'Caio'],
    },
    props: (v) => ({ nome: v.nome, pontos: v.pontos[1] + 110 }),
    sobre: (v) =>
      `A medalha do torneio sai pelos pontos: ouro a partir de ${v.pontos[1]}, prata a partir de ${v.pontos[0]} e bronze antes disso.`,
    codigo: (v) => `function premio(pontos) {
  if (pontos >= ${v.pontos[1]}) return 'ouro';
  if (pontos >= ${v.pontos[0]}) return 'prata';
  return 'bronze';
}

export function Medalha({ nome, pontos }) {
  return <p>{nome} ganhou {premio(pontos)}</p>;
}
`,
    roteiro: (v) => [
      { props: { pontos: v.pontos[1] } },
      { props: { pontos: v.pontos[0] + 20 } },
      { props: { pontos: v.pontos[0] } },
      { props: { pontos: v.pontos[0] - 1 } },
    ],
  },
  {
    id: 'cofrinho',
    fase: 'portoes',
    componente: 'Cofrinho',
    arquivo: 'Cofrinho.jsx',
    variaveis: { dona: ['Nina', 'Bia', 'Duda', 'Malu'], arco: [30, 50, 80, 120] },
    props: () => ({ moedas: 0 }),
    sobre: (v) =>
      `O cofrinho da ${v.dona} só mostra a linha das moedas quando tem alguma, e avisa quando já dá pra comprar o arco de ${v.arco}.`,
    codigo: (v) => `export function Cofrinho({ moedas }) {
  return (
    <div>
      <p>Cofrinho da ${v.dona}</p>
      {moedas > 0 && <p>Moedas: {moedas}</p>}
      <p>{moedas >= ${v.arco} ? 'Dá pra comprar o arco!' : 'Ainda não dá pro arco.'}</p>
    </div>
  );
}
`,
    roteiro: (v) => [{ props: { moedas: v.arco - 1 } }, { props: { moedas: v.arco } }, { props: { moedas: v.arco + 15 } }],
  },
  {
    id: 'teleferico',
    fase: 'portoes',
    componente: 'Teleferico',
    arquivo: 'Teleferico.jsx',
    variaveis: { limite: [80, 100, 120, 150] },
    props: (v) => ({ peso: v.limite, nevasca: false }),
    sobre: (v) => `O teleférico aguenta até ${v.limite} quilos, e com nevasca ele não sai.`,
    codigo: (v) => `export function Teleferico({ peso, nevasca }) {
  const pode = peso <= ${v.limite} && !nevasca;

  return (
    <div>
      <p>Carga: {peso} quilos</p>
      <p>{pode ? 'Pode subir a montanha' : 'Hoje não sai do lugar'}</p>
    </div>
  );
}
`,
    roteiro: (v) => [
      { props: { peso: v.limite + 1 } },
      { props: { peso: v.limite - 30, nevasca: true } },
      { props: { nevasca: false } },
    ],
  },
  {
    id: 'bestiario',
    fase: 'ponte',
    componente: 'Bestiario',
    arquivo: 'Bestiario.jsx',
    variaveis: {
      monstros: [
        [['Morcego', 1], ['Slime', 3], ['Harpia', 5], ['Hidra', 8]],
        [['Rato de esgoto', 1], ['Lagarto', 4], ['Basilisco', 6], ['Quimera', 9]],
        [['Coruja sombria', 2], ['Javali', 5], ['Troll das pedras', 7], ['Serpente marinha', 10]],
      ],
    },
    props: (v) => ({ nivel: v.monstros[1][1] }),
    sobre: () => 'O bestiário lista só os monstros que o nível do caçador já pode enfrentar.',
    codigo: (v) => `const MONSTROS = [
${v.monstros.map(([nome, nivel]) => `  { nome: '${nome}', nivel: ${nivel} },`).join('\n')}
];

export function Bestiario({ nivel }) {
  const liberados = MONSTROS.filter((monstro) => monstro.nivel <= nivel);

  return (
    <div>
      <p>Monstros até o nível {nivel}:</p>
      <ul>
        {liberados.map((monstro) => (
          <li key={monstro.nome}>{monstro.nome}</li>
        ))}
      </ul>
    </div>
  );
}
`,
    roteiro: (v) => [{ props: { nivel: v.monstros[3][1] } }, { props: { nivel: v.monstros[2][1] } }],
  },
  {
    id: 'torneio',
    fase: 'ponte',
    componente: 'Torneio',
    arquivo: 'Torneio.jsx',
    variaveis: {
      distancias: [
        [[95, 120, 8], [300, 45, 1000, 7]],
        [[61, 9, 150], [12, 105, 3, 47]],
        [[200, 35, 4], [88, 1000, 9, 130]],
      ],
    },
    props: (v) => ({ distancias: v.distancias[0] }),
    sobre: () => 'O placar do torneio de arco vai da flecha mais perto do alvo pra mais longe.',
    codigo: () => `export function Torneio({ distancias }) {
  const ordem = [...distancias].sort((a, b) => a - b);

  return (
    <ol>
      {ordem.map((distancia) => (
        <li key={distancia}>{distancia} cm do alvo</li>
      ))}
    </ol>
  );
}
`,
    roteiro: (v) => [{ props: { distancias: v.distancias[1] } }],
  },
  {
    id: 'sentinela',
    fase: 'ponte',
    componente: 'Sentinela',
    arquivo: 'Sentinela.jsx',
    variaveis: {
      visitantes: [
        [['Mercador', 2], ['Encapuzado', 3], ['Mago errante', 5]],
        [['Bardo', 1], ['Ladra', 3], ['Gigante', 6]],
        [['Peregrino', 2], ['Caçador', 4], ['Bruxa', 3]],
      ],
    },
    props: (v) => ({ visitantes: v.visitantes.map(([nome, suspeita], i) => ({ id: i + 1, nome, suspeita })) }),
    sobre: () => 'A sentinela do portão conta quantos visitantes têm suspeita 3 ou mais e lista o nome de todos.',
    codigo: () => `export function Sentinela({ visitantes }) {
  const suspeitos = visitantes.filter((visitante) => visitante.suspeita >= 3);

  return (
    <div>
      <p>Suspeitos no portão: {suspeitos.length}</p>
      <ul>
        {visitantes.map((visitante) => (
          <li key={visitante.id}>{visitante.nome}</li>
        ))}
      </ul>
    </div>
  );
}
`,
    roteiro: (v) => [{ props: { visitantes: [{ id: 9, nome: v.visitantes[0][0], suspeita: 3 }] } }],
  },
  {
    id: 'ritual',
    fase: 'porta',
    componente: 'Ritual',
    arquivo: 'Ritual.jsx',
    variaveis: { ritual: ['do eclipse', 'da lua cheia', 'das sete velas', 'do sapo dourado'] },
    funcoes: ['tique'],
    sobre: (v) => `O ritual ${v.ritual} conta os segundos e chama o tique a cada segundo, até sair da tela.`,
    codigo: (v) => `import { useEffect, useState } from 'react';

export function Ritual({ tique }) {
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSegundos((s) => s + 1);
      tique();
    }, 1000);
    return () => clearInterval(id);
  }, [tique]);

  return <p>Ritual ${v.ritual}: {segundos}s</p>;
}
`,
    roteiro: () => [{ esperar: 1000 }, { esperar: 2000 }, { desmontar: true }],
  },
  {
    id: 'farol',
    fase: 'porta',
    componente: 'Farol',
    arquivo: 'Farol.jsx',
    variaveis: {
      direcoes: [
        ['norte', 'sul'],
        ['leste', 'oeste'],
        ['porto', 'recife'],
        ['cais', 'mar aberto'],
      ],
    },
    funcoes: ['sinalizar'],
    props: (v) => ({ direcao: v.direcoes[0] }),
    sobre: () => 'O farol chama o sinalizar com a direção pra onde a luz aponta, uma vez por segundo.',
    codigo: () => `import { useEffect } from 'react';

export function Farol({ direcao, sinalizar }) {
  useEffect(() => {
    const id = setInterval(() => sinalizar(direcao), 1000);
    return () => clearInterval(id);
  }, [direcao, sinalizar]);

  return <p>Luz apontando pro {direcao}</p>;
}
`,
    roteiro: (v) => [{ esperar: 1000 }, { props: { direcao: v.direcoes[1] } }, { esperar: 2000 }, { desmontar: true }],
  },
  {
    id: 'caldeirao',
    fase: 'porta',
    componente: 'Caldeirao',
    arquivo: 'Caldeirao.jsx',
    variaveis: { inicio: [3, 4, 5] },
    funcoes: ['servir'],
    sobre: (v) => `O caldeirão conta de ${v.inicio} até 0, um número por segundo; no 0 a sopa fica pronta e ele chama o servir.`,
    codigo: (v) => `import { useEffect, useState } from 'react';

export function Caldeirao({ servir }) {
  const [falta, setFalta] = useState(${v.inicio});

  useEffect(() => {
    if (falta === 0) {
      servir();
      return;
    }
    const id = setTimeout(() => setFalta(falta - 1), 1000);
    return () => clearTimeout(id);
  }, [falta, servir]);

  if (falta === 0) return <p>A sopa está pronta!</p>;
  return <p>Ferve em {falta}...</p>;
}
`,
    roteiro: (v) => [{ esperar: 1000 }, { esperar: (v.inicio - 1) * 1000 }, { esperar: 2000 }],
  },
  {
    id: 'pombo',
    fase: 'mensageiro',
    componente: 'PomboCorreio',
    arquivo: 'PomboCorreio.jsx',
    variaveis: {
      recado: [
        ['Lia', 'o portão leste está aberto'],
        ['Tom', 'traga mais queijo'],
        ['Bia', 'vi um dragão no telhado'],
        ['Rui', 'a reunião é ao meio-dia'],
      ],
    },
    rotas: (v) => ({ '/api/recado': { de: v.recado[0], texto: v.recado[1] } }),
    sobre: () => 'O pombo-correio busca o recado no servidor e mostra quem mandou e o que diz.',
    codigo: () => `import { useEffect, useState } from 'react';

export function PomboCorreio() {
  const [recado, setRecado] = useState(null);

  useEffect(() => {
    fetch('/api/recado')
      .then((resposta) => resposta.json())
      .then((dados) => setRecado(dados));
  }, []);

  if (!recado) return <p>Esperando o pombo...</p>;
  return <p>{recado.de} mandou: {recado.texto}</p>;
}
`,
    roteiro: () => [{ entregar: true }],
  },
  {
    id: 'leilao',
    fase: 'mensageiro',
    componente: 'Leilao',
    arquivo: 'Leilao.jsx',
    variaveis: {
      itens: [
        ['Coroa amassada', 'Bota de sete léguas'],
        ['Lança torta', 'Mapa rasgado', 'Ovo de grifo'],
        ['Harpa velha', 'Capa de chuva'],
      ],
    },
    rotas: (v) => ({
      '/api/leilao': {
        total: v.itens.length,
        itens: v.itens.map((nome, i) => ({ id: i + 1, nome })),
      },
    }),
    sobre: () => 'O leilão busca os itens no servidor e mostra o nome de cada um quando a lista chega.',
    codigo: () => `import { useEffect, useState } from 'react';

export function Leilao() {
  const [itens, setItens] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    // o servidor responde: { total, itens: [{ id, nome }] }
    fetch('/api/leilao')
      .then((resposta) => resposta.json())
      .then((dados) => {
        setItens(dados.itens);
        setCarregando(false);
      });
  }, []);

  if (carregando) return <p>Abrindo o leilão...</p>;
  return (
    <ul>
      {itens.map((item) => (
        <li key={item.id}>{item.nome}</li>
      ))}
    </ul>
  );
}
`,
    roteiro: () => [{ entregar: true }],
  },
  {
    id: 'forja',
    fase: 'guardiao',
    componente: 'Forja',
    arquivo: 'Forja.jsx',
    variaveis: { maximo: [100, 120, 150], calor: [20, 25, 30, 40] },
    sobre: (v) =>
      `A forja esquenta a espada ${v.calor} graus por vez, mas nunca passa de ${v.maximo}, senão o aço racha. No máximo, o botão Esquentar fica bloqueado.`,
    codigo: (v) => `import { useState } from 'react';

const MAXIMO = ${v.maximo};

export function Forja() {
  const [graus, setGraus] = useState(${v.maximo - v.calor - 10});
  const noLimite = graus >= MAXIMO;

  return (
    <div>
      <p>Espada a {graus} de {MAXIMO} graus</p>
      <button onClick={() => setGraus(Math.min(graus + ${v.calor}, MAXIMO))} disabled={noLimite}>
        Esquentar
      </button>
      <button onClick={() => setGraus(graus - 20)}>Esfriar</button>
    </div>
  );
}
`,
    roteiro: () => [{ clicar: 'Esquentar' }, { clicar: 'Esquentar' }, { clicar: 'Esfriar' }, { clicar: 'Esquentar' }],
  },
  {
    id: 'tabuleiro',
    fase: 'guardiao',
    componente: 'Tabuleiro',
    arquivo: 'Tabuleiro.jsx',
    variaveis: { rival: ['goblin', 'fantasma', 'esqueleto', 'gnomo'] },
    sobre: (v) => `No jogo de tabuleiro, você só joga o dado na sua vez, e o botão do ${v.rival} só serve na vez dele.`,
    codigo: (v) => `import { useState } from 'react';

export function Tabuleiro() {
  const [vez, setVez] = useState('voce');
  const [casas, setCasas] = useState(0);

  function jogarDado() {
    setCasas(casas + 3);
    setVez('rival');
  }

  return (
    <div>
      <p>Casas andadas: {casas}</p>
      <p>{vez === 'voce' ? 'Sua vez' : 'Vez do ${v.rival}'}</p>
      <button onClick={jogarDado} disabled={vez !== 'voce'}>Jogar dado</button>
      <button onClick={() => setVez('voce')} disabled={vez === 'voce'}>O ${v.rival} já jogou</button>
    </div>
  );
}
`,
    roteiro: (v) => [{ clicar: 'Jogar dado' }, { clicar: 'Jogar dado' }, { clicar: `O ${v.rival} já jogou` }, { clicar: 'Jogar dado' }],
  },
  {
    id: 'biblioteca',
    fase: 'guardiao',
    componente: 'Biblioteca',
    arquivo: 'Biblioteca.jsx',
    variaveis: {
      livros: [
        [['O Dragão Azul', 'Receitas de Ogro', 'O Dragão Velho', 'Mapas Antigos'], 'dragão', 'MAPAS'],
        [['Feitiços Fáceis', 'Lendas do Mar', 'Feitiços Proibidos', 'Diário do Rei'], 'feitiços', 'DIÁRIO'],
        [['Ervas e Venenos', 'Canções de Taverna', 'Ervas da Montanha', 'Astronomia'], 'ervas', 'ASTRO'],
      ],
    },
    sobre: () => 'A busca da biblioteca acha o livro do jeito que a pessoa digitar, com maiúscula ou não.',
    codigo: (v) => `import { useState } from 'react';

const LIVROS = [${lista(v.livros[0])}];

export function Biblioteca() {
  const [busca, setBusca] = useState('');
  const achados = LIVROS.filter((livro) => livro.toLowerCase().includes(busca.toLowerCase()));

  return (
    <div>
      <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Procurar livro" />
      <p>Achados: {achados.length}</p>
      {achados.map((livro) => (
        <p key={livro}>{livro}</p>
      ))}
    </div>
  );
}
`,
    roteiro: (v) => [{ digitar: v.livros[1] }, { digitar: v.livros[2] }, { digitar: '' }],
  },
];
