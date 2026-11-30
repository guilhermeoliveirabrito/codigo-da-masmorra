import { flushSync } from 'react-dom';
import { criarRelogio, criarServidor } from '../motor/ambiente';
import {
  acharBotao,
  acharTextoSolto,
  criarEspiao,
  desenharEscondido,
  erro,
  mensagemTextoSolto,
  normalizar,
  ok,
  quase,
} from '../motor/testar';

// Os bugs que o goblin espalha. Cada um é de uma fase: só aparece depois que você passou dela.
// codigo: o componente quebrado; testar: confere o conserto (igual ao verificar das fases)
// marca: um pedaço da linha quebrada (a lupa usa pra achar a linha); pista: lembrete do assunto
// conceito: quando o assunto do bug não é bem o da fase

const esperar = (ms) => new Promise((pronto) => setTimeout(pronto, ms));

async function esperarAte(condicao, limite) {
  for (let passou = 0; passou < limite; passou += 15) {
    if (condicao()) return;
    await esperar(15);
  }
}

// em que linha está o problema. Procura no código da tela (a pessoa pode ter mudado
// linhas de lugar); se a linha já foi mexida e a marca sumiu, vale a do código original
export function linhaDoBug(bug, modo, codigo = bug.codigo[modo]) {
  const marca = typeof bug.marca === 'string' ? bug.marca : bug.marca[modo];
  const achar = (texto) => texto.split('\n').findIndex((linha) => linha.includes(marca)) + 1;
  return achar(codigo) || achar(bug.codigo[modo]);
}

const evento = (modo) => (modo === 'web' ? 'onClick' : 'onPress');
const botaoDe = (modo) => (modo === 'web' ? '<button>' : '<Pressable>');

// o texto da tela, com espaço entre um elemento e outro (o textContent gruda
// "Bolsa do aventureiro" no "0" que vem depois)
function lerTexto(container) {
  const andarilho = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  let texto = '';
  let pai = null;
  for (let no = andarilho.nextNode(); no; no = andarilho.nextNode()) {
    texto += no.parentNode === pai ? no.textContent : ` ${no.textContent}`;
    pai = no.parentNode;
  }
  return texto.replace(/\s+/g, ' ').trim();
}

// desenha escondido e já confere erro e texto solto; quem chama desmonta no fim
function abrir(elemento, { modo, traduzir }, opcoes) {
  const teste = desenharEscondido(elemento, opcoes?.espiao, opcoes);
  const texto = () => normalizar(lerTexto(teste.container));
  const bruto = () => lerTexto(teste.container);
  let problema = null;
  if (teste.erro) problema = erro(traduzir(teste.erro));
  else if (modo === 'mobile') {
    const solto = acharTextoSolto(teste.container);
    if (solto) problema = quase(mensagemTextoSolto(solto));
  }
  return { teste, texto, bruto, problema };
}

function acharBotaoPeloTexto(container, modo, texto) {
  const botoes = container.querySelectorAll(modo === 'web' ? 'button' : '[data-rn="Pressable"]');
  return [...botoes].find((botao) => normalizar(botao.textContent).includes(normalizar(texto)));
}

// o desenharEscondido marca um espião só; assim ele marca todos
const juntarEspioes = (...espioes) => ({
  set desenhando(valor) {
    espioes.forEach((espiao) => (espiao.desenhando = valor));
  },
});

const ultimaChamada = (espiao) => espiao.argumentos[espiao.argumentos.length - 1] ?? [];

// tocha: começa apagada (Acender) e cada clique troca
function testarTocha(dicaDoComeco) {
  return ({ Componente, modo, traduzir }) => {
    const { teste, texto, problema } = abrir(<Componente />, { modo, traduzir });
    try {
      if (problema) return problema;
      if (!texto().includes('acender')) return quase(dicaDoComeco);
      const botao = acharBotao(teste.container, modo);
      if (!botao) return quase('Cadê o botão da tocha?');
      teste.clicar(botao);
      if (teste.erro) return erro(traduzir(teste.erro));
      if (!texto().includes('apagar')) {
        return quase('Clicar não acendeu a tocha. Quem muda o estado é a função do useState: `setAcesa(!acesa)`.');
      }
      teste.clicar(botao);
      if (!texto().includes('acender')) return quase('A tocha acendeu, mas não apagou no segundo clique.');
      return ok('Consertado!');
    } finally {
      teste.desmontar();
    }
  };
}

// portão: o texto muda conforme a prop temChave
function testarPortao(conferir) {
  return ({ Componente, modo, traduzir }) => {
    for (const temChave of [true, false]) {
      const { teste, texto, problema } = abrir(<Componente temChave={temChave} />, { modo, traduzir });
      try {
        if (problema) return problema;
        const dica = conferir(temChave, texto());
        if (dica) return quase(dica);
      } finally {
        teste.desmontar();
      }
    }
    return ok('Consertado!');
  };
}

const TABUAS = ['carvalho', 'pinho', 'cedro'];

export const BUGS = [
  {
    id: 'taverna-comentario',
    fase: 'placa',
    componente: 'Cardapio',
    arquivo: 'Cardapio.jsx',
    marca: '// o preço',
    pista: 'Dentro do JSX, o // não é comentário.',
    missao: 'O cardápio da taverna está mostrando um recado que era só pro cozinheiro.',
    dica: 'Comentário dentro do JSX vai entre chaves, assim: `{/* recado */}`.',
    codigo: {
      web: `export function Cardapio() {
  return (
    <div>
      <h2>Taverna do Javali</h2>
      // o preço sobe na sexta
      <p>Ensopado de cogumelo: 5 moedas</p>
      <p>Pão de pedra: 2 moedas</p>
    </div>
  );
}
`,
      mobile: `import { Text, View } from 'react-native';

export function Cardapio() {
  return (
    <View>
      <Text>Taverna do Javali</Text>
      // o preço sobe na sexta
      <Text>Ensopado de cogumelo: 5 moedas</Text>
      <Text>Pão de pedra: 2 moedas</Text>
    </View>
  );
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const { teste, texto, problema } = abrir(<Componente />, { modo, traduzir });
      try {
        if (teste.erro) return problema;
        if (texto().includes('o preco sobe')) {
          return quase(
            modo === 'web'
              ? 'O recado do cozinheiro apareceu no cardápio, com as barras e tudo. Dentro do JSX, o `//` não vira comentário: vira texto, igual o resto.'
              : 'O recado do cozinheiro apareceu solto no cardápio, com as barras e tudo (num celular de verdade, texto fora de um `<Text>` fecha o app). Dentro do JSX, o `//` não vira comentário: vira texto.'
          );
        }
        if (problema) return problema;
        const linhas = ['taverna do javali', 'ensopado de cogumelo 5 moedas', 'pao de pedra 2 moedas'];
        if (linhas.some((linha) => !texto().includes(linha))) {
          return quase('O cardápio precisa continuar com o nome da taverna e os dois pratos.');
        }
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'lapide-return',
    fase: 'placa',
    componente: 'Lapide',
    arquivo: 'Lapide.jsx',
    marca: 'return',
    pista: 'Um return sozinho na linha não devolve o que vem embaixo.',
    missao: 'A lápide devia ter um nome e um epitáfio. Está em branco, e o código parece todo certo.',
    dica: 'Se abrir um parêntese depois do return, ele precisa fechar depois do JSX.',
    codigo: {
      web: `export function Lapide() {
  return
    <div>
      <h2>Aqui jaz Sir Teclado</h2>
      <p>Esqueceu de salvar o arquivo</p>
    </div>;
}
`,
      mobile: `import { Text, View } from 'react-native';

export function Lapide() {
  return
    <View>
      <Text>Aqui jaz Sir Teclado</Text>
      <Text>Esqueceu de salvar o arquivo</Text>
    </View>;
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const { teste, texto, problema } = abrir(<Componente />, { modo, traduzir });
      try {
        if (problema) return problema;
        if (!texto()) {
          return quase(
            'A lápide continua em branco. Quando o `return` fica sozinho no fim da linha, o JavaScript termina ele ali mesmo, sem nada: o JSX de baixo nunca é devolvido.'
          );
        }
        if (!texto().includes('aqui jaz sir teclado') || !texto().includes('esqueceu de salvar o arquivo')) {
          return quase('A lápide precisa do nome e do epitáfio.');
        }
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'grito-do-ogro',
    fase: 'placa',
    componente: 'Ogro',
    arquivo: 'Ogro.jsx',
    marca: 'toUpperCase',
    pista: 'Sem parênteses, a função não roda.',
    missao: 'O ogro devia gritar, todo em maiúsculas: "SAIAM DA MINHA PONTE!". Ele abre a boca e não sai nada.',
    codigo: {
      web: `const grito = 'saiam da minha ponte!';

export function Ogro() {
  return <p>O ogro gritou: {grito.toUpperCase}</p>;
}
`,
      mobile: `import { Text } from 'react-native';

const grito = 'saiam da minha ponte!';

export function Ogro() {
  return <Text>O ogro gritou: {grito.toUpperCase}</Text>;
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const { teste, bruto, problema } = abrir(<Componente />, { modo, traduzir });
      try {
        if (problema) return problema;
        const fala = bruto();
        if (fala === 'O ogro gritou: SAIAM DA MINHA PONTE!') return ok('Consertado!');
        if (/gritou:?$/.test(fala)) {
          return quase(
            'O ogro abriu a boca e não saiu nada. O `toUpperCase` é uma função: do jeito que está, ela foi entregue inteira pro JSX, mas ninguém mandou ela rodar.'
          );
        }
        if (fala.includes('saiam da minha ponte')) return quase('O ogro está falando baixinho. O grito precisa sair todo em maiúsculas.');
        return quase(`O ogro está dizendo "${fala}", e devia ser "O ogro gritou: SAIAM DA MINHA PONTE!".`);
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'pocao-texto',
    fase: 'crachas',
    componente: 'Enfermaria',
    arquivo: 'Enfermaria.jsx',
    marca: 'cura="3"',
    pista: 'Entre aspas, a prop chega como texto.',
    missao: 'A poção cura 3 de vida. Quem tinha 7 devia ficar com 10, mas a conta deu um número esquisito.',
    codigo: {
      web: `function Pocao({ cura }) {
  const vida = 7;
  return <p>Vida depois da poção: {vida + cura}</p>;
}

export function Enfermaria() {
  return <Pocao cura="3" />;
}
`,
      mobile: `import { Text } from 'react-native';

function Pocao({ cura }) {
  const vida = 7;
  return <Text>Vida depois da poção: {vida + cura}</Text>;
}

export function Enfermaria() {
  return <Pocao cura="3" />;
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const { teste, texto, bruto, problema } = abrir(<Componente />, { modo, traduzir });
      try {
        if (problema) return problema;
        if (texto() === 'vida depois da pocao 10') return ok('Consertado!');
        if (texto().endsWith('73')) {
          return quase(
            'A poção curou demais: a vida foi pra 73. O 7 não somou com o 3, ele grudou no 3, como se os dois fossem texto. Repare em como o 3 chega na `Pocao`.'
          );
        }
        return quase(`A enfermaria está mostrando "${bruto()}". A vida devia ficar em 10.`);
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'moldura-vazia',
    fase: 'crachas',
    componente: 'Galeria',
    arquivo: 'Galeria.jsx',
    marca: '({ conteudo })',
    pista: 'O que vai entre as tags chega numa prop de nome especial.',
    missao: 'O retrato do Rei Goblin foi pendurado na galeria, mas a moldura está vazia.',
    codigo: {
      web: `function Moldura({ conteudo }) {
  return (
    <div>
      {conteudo}
      <p>Galeria real</p>
    </div>
  );
}

export function Galeria() {
  return (
    <Moldura>
      <p>Retrato do Rei Goblin</p>
    </Moldura>
  );
}
`,
      mobile: `import { Text, View } from 'react-native';

function Moldura({ conteudo }) {
  return (
    <View>
      {conteudo}
      <Text>Galeria real</Text>
    </View>
  );
}

export function Galeria() {
  return (
    <Moldura>
      <Text>Retrato do Rei Goblin</Text>
    </Moldura>
  );
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const { teste, texto, problema } = abrir(<Componente />, { modo, traduzir });
      try {
        if (problema) return problema;
        if (!texto().includes('retrato do rei goblin')) {
          return quase(
            'A moldura continua vazia. O retrato foi colocado entre `<Moldura>` e `</Moldura>`, e o que vai ali dentro não chega com o nome que você escolher: chega sempre numa prop com um nome especial.'
          );
        }
        if (!texto().includes('galeria real')) return quase('A plaquinha "Galeria real" sumiu da moldura.');
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'escudo-minusculo',
    fase: 'crachas',
    conceito: 'componentes',
    componente: 'Arsenal',
    arquivo: 'Arsenal.jsx',
    marca: '<escudo',
    pista: 'No JSX, tag com letra minúscula é tag do HTML.',
    missao: 'O arsenal devia mostrar o escudo da Lia. O componente do escudo existe, mas não aparece.',
    codigo: {
      web: `function escudo({ dono }) {
  return <p>Escudo de {dono}</p>;
}

export function Arsenal() {
  return (
    <div>
      <h2>Arsenal do castelo</h2>
      <escudo dono="Lia" />
    </div>
  );
}
`,
      mobile: `import { Text, View } from 'react-native';

function escudo({ dono }) {
  return <Text>Escudo de {dono}</Text>;
}

export function Arsenal() {
  return (
    <View>
      <Text>Arsenal do castelo</Text>
      <escudo dono="Lia" />
    </View>
  );
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const { teste, texto, problema } = abrir(<Componente />, { modo, traduzir });
      try {
        if (teste.erro && String(teste.erro.message).includes('<escudo>')) {
          return quase(
            'O escudo derrubou a tela. No JSX, uma tag com letra minúscula é tag do HTML (e no celular nem existe HTML): o React nem chegou a olhar pro seu componente.'
          );
        }
        if (problema) return problema;
        if (!texto().includes('escudo de lia')) {
          return quase(
            'O escudo não apareceu. No JSX, uma tag com letra minúscula é tag do HTML: o React procurou um `<escudo>` do navegador, que não existe, e nem olhou pro seu componente.'
          );
        }
        if (!texto().includes('arsenal do castelo')) return quase('O nome do arsenal sumiu.');
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'botao-runico',
    fase: 'alavanca',
    componente: 'Feiticeiro',
    arquivo: 'Feiticeiro.jsx',
    marca: { web: '<button>', mobile: '<Pressable>' },
    pista: 'Componente seu não repassa o evento sozinho.',
    missao: 'O feitiço devia sair quando alguém aperta o botão rúnico. O botão aparece, mas não faz nada.',
    props: { lancar: () => {} },
    codigo: {
      web: `function BotaoRunico({ texto }) {
  return <button>{texto}</button>;
}

export function Feiticeiro({ lancar }) {
  return <BotaoRunico texto="Lançar feitiço" onClick={lancar} />;
}
`,
      mobile: `import { Pressable, Text } from 'react-native';

function BotaoRunico({ texto }) {
  return (
    <Pressable>
      <Text>{texto}</Text>
    </Pressable>
  );
}

export function Feiticeiro({ lancar }) {
  return <BotaoRunico texto="Lançar feitiço" onPress={lancar} />;
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const lancar = criarEspiao();
      const { teste, problema } = abrir(<Componente lancar={lancar.fn} />, { modo, traduzir }, { espiao: lancar });
      try {
        if (problema) return problema;
        if (lancar.chamadasDesenhando > 0) return quase('O feitiço saiu sozinho, antes de alguém apertar o botão.');
        const botao = acharBotao(teste.container, modo);
        if (!botao) return quase('Cadê o botão rúnico?');
        teste.clicar(botao);
        if (lancar.chamadas === 0) {
          return quase(
            `O botão foi apertado e o feitiço não saiu. O Feiticeiro entrega o \`${evento(modo)}\` pro BotaoRunico, só que uma prop não faz nada sozinha: alguém precisa passar ela pro \`${botaoDe(modo)}\` de verdade.`
          );
        }
        if (lancar.chamadas > 1) return quase('Um aperto só lançou o feitiço mais de uma vez.');
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'flecha-de-fogo',
    fase: 'alavanca',
    componente: 'Arqueiro',
    arquivo: 'Arqueiro.jsx',
    marca: '() => atirar}',
    pista: 'A arrow function cita o atirar, mas não chama.',
    missao: 'O arqueiro tem duas flechas. A comum voa certinho; a de fogo não sai do arco.',
    props: { atirar: () => {} },
    codigo: {
      web: `export function Arqueiro({ atirar }) {
  return (
    <div>
      <button onClick={() => atirar('comum')}>Flecha comum</button>
      <button onClick={() => atirar}>Flecha de fogo</button>
    </div>
  );
}
`,
      mobile: `import { Pressable, Text, View } from 'react-native';

export function Arqueiro({ atirar }) {
  return (
    <View>
      <Pressable onPress={() => atirar('comum')}>
        <Text>Flecha comum</Text>
      </Pressable>
      <Pressable onPress={() => atirar}>
        <Text>Flecha de fogo</Text>
      </Pressable>
    </View>
  );
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const atirar = criarEspiao();
      const { teste, problema } = abrir(<Componente atirar={atirar.fn} />, { modo, traduzir }, { espiao: atirar });
      try {
        if (problema) return problema;
        if (atirar.chamadasDesenhando > 0) return quase('O arqueiro atirou sozinho, antes de alguém clicar.');
        const fogo = acharBotaoPeloTexto(teste.container, modo, 'fogo');
        const comum = acharBotaoPeloTexto(teste.container, modo, 'comum');
        if (!fogo || !comum) return quase('O arqueiro precisa dos dois botões: Flecha comum e Flecha de fogo.');
        teste.clicar(fogo);
        if (atirar.chamadas === 0) {
          return quase(
            'Clicar na flecha de fogo não fez nada. A arrow function roda no clique, mas lá dentro o `atirar` só aparece, sem ser chamado. Compare com a flecha comum.'
          );
        }
        const [tipo] = ultimaChamada(atirar);
        if (tipo !== 'fogo') {
          if (tipo === undefined) return quase("A flecha saiu, mas sem dizer qual é. O `atirar` precisa receber 'fogo'.");
          if (typeof tipo === 'object') {
            return quase("A flecha saiu, mas o `atirar` recebeu o evento do clique no lugar do tipo da flecha. Ele precisa receber 'fogo'.");
          }
          return quase(`A flecha saiu como "${tipo}". Ela é de fogo: o \`atirar\` precisa receber 'fogo'.`);
        }
        teste.clicar(comum);
        if (atirar.chamadas !== 2 || ultimaChamada(atirar)[0] !== 'comum') return quase('Agora a flecha comum parou de funcionar.');
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'portal-e-gongo',
    fase: 'alavanca',
    componente: 'Portal',
    arquivo: 'Portal.jsx',
    marca: '&& tocarGongo()',
    pista: 'O && não quer dizer "e depois".',
    missao: 'Abrir o portal devia fazer duas coisas: abrir e tocar o gongo. O portal abre, mas o gongo fica mudo.',
    props: { abrir: () => {}, tocarGongo: () => {} },
    codigo: {
      web: `export function Portal({ abrir, tocarGongo }) {
  return <button onClick={() => abrir() && tocarGongo()}>Abrir o portal</button>;
}
`,
      mobile: `import { Pressable, Text } from 'react-native';

export function Portal({ abrir, tocarGongo }) {
  return (
    <Pressable onPress={() => abrir() && tocarGongo()}>
      <Text>Abrir o portal</Text>
    </Pressable>
  );
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const portal = criarEspiao();
      const gongo = criarEspiao();
      const { teste, problema } = abrir(
        <Componente abrir={portal.fn} tocarGongo={gongo.fn} />,
        { modo, traduzir },
        { espiao: juntarEspioes(portal, gongo) }
      );
      try {
        if (problema) return problema;
        if (portal.chamadasDesenhando || gongo.chamadasDesenhando) return quase('O portal agiu sozinho, antes de alguém clicar.');
        const botao = acharBotao(teste.container, modo);
        if (!botao) return quase('Cadê o botão do portal?');
        teste.clicar(botao);
        if (portal.chamadas === 0 && gongo.chamadas === 0) return quase('Clicar no botão não fez nada.');
        if (gongo.chamadas === 0) {
          return quase(
            'O portal abriu, mas o gongo ficou mudo. O `&&` só olha o que vem depois dele quando o lado esquerdo dá verdadeiro, e o `abrir()` não devolve nada. Pra fazer duas coisas no clique, cada uma precisa ser chamada por conta própria.'
          );
        }
        if (portal.chamadas === 0) return quase('Agora o gongo toca, mas o portal não abre.');
        if (portal.chamadas > 1 || gongo.chamadas > 1) return quase('Um clique só abriu o portal (ou tocou o gongo) mais de uma vez.');
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'tocha-const',
    fase: 'tocha',
    componente: 'Tocha',
    arquivo: 'Tocha.jsx',
    marca: 'acesa = !acesa',
    pista: 'Estado só muda pela função do useState.',
    missao: 'A tocha devia acender e apagar a cada clique, mas o botão não funciona.',
    codigo: {
      web: `import { useState } from 'react';

export function Tocha() {
  const [acesa, setAcesa] = useState(false);

  return (
    <button onClick={() => { acesa = !acesa; }}>
      {acesa ? 'Apagar' : 'Acender'}
    </button>
  );
}
`,
      mobile: `import { useState } from 'react';
import { Pressable, Text } from 'react-native';

export function Tocha() {
  const [acesa, setAcesa] = useState(false);

  return (
    <Pressable onPress={() => { acesa = !acesa; }}>
      <Text>{acesa ? 'Apagar' : 'Acender'}</Text>
    </Pressable>
  );
}
`,
    },
    testar: testarTocha('O botão devia começar mostrando Acender.'),
  },
  {
    id: 'tocha-comeca',
    fase: 'tocha',
    componente: 'Tocha',
    arquivo: 'Tocha.jsx',
    marca: 'useState(true)',
    pista: 'O valor do começo vai dentro do useState.',
    missao: 'A tocha devia começar apagada, com o botão mostrando Acender.',
    codigo: {
      web: `import { useState } from 'react';

export function Tocha() {
  const [acesa, setAcesa] = useState(true);

  return (
    <button onClick={() => setAcesa(!acesa)}>
      {acesa ? 'Apagar' : 'Acender'}
    </button>
  );
}
`,
      mobile: `import { useState } from 'react';
import { Pressable, Text } from 'react-native';

export function Tocha() {
  const [acesa, setAcesa] = useState(true);

  return (
    <Pressable onPress={() => setAcesa(!acesa)}>
      <Text>{acesa ? 'Apagar' : 'Acender'}</Text>
    </Pressable>
  );
}
`,
    },
    testar: testarTocha('A tocha já começa acesa. O valor do começo é o que vai dentro do `useState(...)`.'),
  },
  {
    id: 'portao-troca',
    fase: 'portoes',
    componente: 'Portao',
    arquivo: 'Portao.jsx',
    marca: "'Fechado' : 'Aberto'",
    pista: 'No ? : o primeiro valor é o do true.',
    missao: 'Quem tem a chave devia ver o portão Aberto. Quem não tem, Fechado.',
    props: { temChave: true },
    codigo: {
      web: `export function Portao({ temChave }) {
  return <p>{temChave ? 'Fechado' : 'Aberto'}</p>;
}
`,
      mobile: `import { Text } from 'react-native';

export function Portao({ temChave }) {
  return <Text>{temChave ? 'Fechado' : 'Aberto'}</Text>;
}
`,
    },
    testar: testarPortao((temChave, texto) => {
      const esperado = temChave ? 'aberto' : 'fechado';
      if (texto === esperado) return null;
      return `Com temChave ${temChave ? 'true' : 'false'}, o portão mostrou "${texto}". No \`?\`, o primeiro valor é o do true e o segundo, o do false.`;
    }),
  },
  {
    id: 'portao-passar',
    fase: 'portoes',
    componente: 'Portao',
    arquivo: 'Portao.jsx',
    marca: '!temChave',
    pista: 'O ! inverte a condição.',
    missao: 'O "Pode passar" só devia aparecer pra quem tem a chave.',
    props: { temChave: true },
    codigo: {
      web: `export function Portao({ temChave }) {
  return (
    <div>
      <p>Portão de ferro</p>
      {!temChave && <p>Pode passar</p>}
    </div>
  );
}
`,
      mobile: `import { Text, View } from 'react-native';

export function Portao({ temChave }) {
  return (
    <View>
      <Text>Portão de ferro</Text>
      {!temChave && <Text>Pode passar</Text>}
    </View>
  );
}
`,
    },
    testar: testarPortao((temChave, texto) => {
      const aparece = texto.includes('pode passar');
      if (temChave && !aparece) return 'Quem tem a chave não viu o "Pode passar". Confira a condição antes do `&&`: o `!` inverte ela.';
      if (!temChave && aparece) return 'Quem não tem a chave está passando. O `&&` só mostra o que vem depois quando a condição é true.';
      if (!texto.includes('portao de ferro')) return 'O "Portão de ferro" sumiu. Ele aparece sempre.';
      return null;
    }),
  },
  {
    id: 'ponte-foreach',
    fase: 'ponte',
    componente: 'Ponte',
    arquivo: 'Ponte.jsx',
    marca: 'forEach',
    pista: 'Só o map devolve uma lista nova.',
    missao: 'A ponte devia ter uma tábua pra cada item: carvalho, pinho e cedro. Não aparece nenhuma.',
    codigo: {
      web: `const TABUAS = ['carvalho', 'pinho', 'cedro'];

export function Ponte() {
  return (
    <ul>
      {TABUAS.forEach((tabua) => (
        <li key={tabua}>{tabua}</li>
      ))}
    </ul>
  );
}
`,
      mobile: `import { Text, View } from 'react-native';

const TABUAS = ['carvalho', 'pinho', 'cedro'];

export function Ponte() {
  return (
    <View>
      {TABUAS.forEach((tabua) => (
        <Text key={tabua}>{tabua}</Text>
      ))}
    </View>
  );
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const { teste, texto, problema } = abrir(<Componente />, { modo, traduzir });
      try {
        if (problema) return problema;
        const faltando = TABUAS.filter((tabua) => !texto().includes(tabua));
        if (faltando.length === TABUAS.length) {
          return quase('Nenhuma tábua apareceu. O `forEach` passa pelos itens, mas não devolve nada. Pra virar JSX, use o `map`.');
        }
        if (faltando.length) return quase(`Faltou a tábua de ${faltando.join(' e ')}.`);
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'ponte-key',
    fase: 'ponte',
    componente: 'Ponte',
    arquivo: 'Ponte.jsx',
    marca: '>{tabua}<',
    pista: 'Item de lista precisa de key.',
    missao: 'A ponte aparece, mas o React reclama. Cada tábua da lista precisa de uma coisa.',
    codigo: {
      web: `const TABUAS = ['carvalho', 'pinho', 'cedro'];

export function Ponte() {
  return (
    <ul>
      {TABUAS.map((tabua) => (
        <li>{tabua}</li>
      ))}
    </ul>
  );
}
`,
      mobile: `import { Text, View } from 'react-native';

const TABUAS = ['carvalho', 'pinho', 'cedro'];

export function Ponte() {
  return (
    <View>
      {TABUAS.map((tabua) => (
        <Text>{tabua}</Text>
      ))}
    </View>
  );
}
`,
    },
    testar({ Componente, modo, traduzir, avisos }) {
      const { teste, texto, problema } = abrir(<Componente />, { modo, traduzir });
      try {
        if (problema) return problema;
        if (TABUAS.some((tabua) => !texto().includes(tabua))) return quase('Alguma tábua sumiu. As três precisam aparecer.');
        if ([...avisos].some((aviso) => aviso.includes('key'))) {
          return { ...quase('Cada item criado no `map` precisa de uma `key` única. Aqui o próprio nome serve: `key={tabua}`.'), esconderAvisos: true };
        }
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'rio-coluna',
    fase: 'rio',
    componente: 'Rio',
    arquivo: 'Rio.jsx',
    marca: "'column'",
    pista: 'Lado a lado é \'row\'.',
    missao: 'As pedras deviam ficar lado a lado, em fila, pro Tom atravessar.',
    codigo: {
      web: `export function Rio() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span>pedra</span>
      <span>pedra</span>
      <span>pedra</span>
    </div>
  );
}
`,
      mobile: `import { Text, View } from 'react-native';

export function Rio() {
  return (
    <View style={{ flexDirection: 'column', gap: 8 }}>
      <Text>pedra</Text>
      <Text>pedra</Text>
      <Text>pedra</Text>
    </View>
  );
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const { teste, problema } = abrir(<Componente />, { modo, traduzir }, { largura: 320 });
      try {
        if (problema) return problema;
        const pedras = [...(teste.container.firstElementChild?.children ?? [])];
        if (pedras.length !== 3) return quase('O rio precisa das três pedras.');
        const caixas = pedras.map((pedra) => pedra.getBoundingClientRect());
        const emFila = caixas.every((caixa, i) => i === 0 || (Math.abs(caixa.top - caixas[0].top) < 3 && caixa.left > caixas[i - 1].left));
        if (!emFila) {
          return quase("As pedras estão uma embaixo da outra. Pra ficarem lado a lado, a direção do flex é `'row'`.");
        }
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'porta-limpeza',
    fase: 'porta',
    componente: 'Ampulheta',
    arquivo: 'Ampulheta.jsx',
    marca: 'setInterval(tique, 1000)',
    pista: 'O efeito pode devolver uma função de limpeza.',
    missao: 'A ampulheta continua batendo depois que sai da tela. Falta arrumar a bagunça no fim.',
    props: { tique: () => {} },
    codigo: {
      web: `import { useEffect } from 'react';

export function Ampulheta({ tique }) {
  useEffect(() => {
    setInterval(tique, 1000);
  }, []);

  return <p>Tic-tac...</p>;
}
`,
      mobile: `import { useEffect } from 'react';
import { Text } from 'react-native';

export function Ampulheta({ tique }) {
  useEffect(() => {
    setInterval(tique, 1000);
  }, []);

  return <Text>Tic-tac...</Text>;
}
`,
    },
    testar({ Componente, modo, traduzir, montar }) {
      const relogio = criarRelogio();
      let Ampulheta;
      try {
        Ampulheta = montar(relogio.ambiente) ?? Componente;
      } catch (e) {
        return erro(traduzir(e));
      }
      const tique = criarEspiao();
      const { teste, problema } = abrir(<Ampulheta tique={tique.fn} />, { modo, traduzir });
      const andar = (ms) => relogio.avancar(ms, (funcao) => flushSync(funcao));
      let desmontado = false;
      try {
        if (problema) return problema;
        andar(1000);
        if (relogio.erro) return erro(traduzir(relogio.erro));
        if (tique.chamadas === 0) return quase('A ampulheta parou de bater. O `setInterval(tique, 1000)` continua lá dentro do useEffect.');
        teste.desmontar();
        desmontado = true;
        const antes = tique.chamadas;
        andar(3000);
        if (tique.chamadas > antes) {
          return quase(
            'A ampulheta saiu da tela e continuou batendo. Guarde o id do intervalo e devolva a limpeza no efeito: `const id = setInterval(tique, 1000);` e `return () => clearInterval(id);`.'
          );
        }
        return ok('Consertado!');
      } finally {
        if (!desmontado) teste.desmontar();
      }
    },
  },
  {
    id: 'porta-dependencia',
    fase: 'porta',
    componente: 'Porta',
    arquivo: 'Porta.jsx',
    marca: '}, []);',
    pista: 'A lista no fim diz quando o efeito roda de novo.',
    missao: 'A porta devia contar um rangido toda vez que abre. O contador não sai do zero.',
    codigo: {
      web: `import { useEffect, useState } from 'react';

export function Porta() {
  const [aberta, setAberta] = useState(false);
  const [rangidos, setRangidos] = useState(0);

  useEffect(() => {
    if (aberta) setRangidos((n) => n + 1);
  }, []);

  return (
    <button onClick={() => setAberta(!aberta)}>
      {aberta ? 'Fechar' : 'Abrir'} (rangeu {rangidos})
    </button>
  );
}
`,
      mobile: `import { useEffect, useState } from 'react';
import { Pressable, Text } from 'react-native';

export function Porta() {
  const [aberta, setAberta] = useState(false);
  const [rangidos, setRangidos] = useState(0);

  useEffect(() => {
    if (aberta) setRangidos((n) => n + 1);
  }, []);

  return (
    <Pressable onPress={() => setAberta(!aberta)}>
      <Text>{aberta ? 'Fechar' : 'Abrir'} (rangeu {rangidos})</Text>
    </Pressable>
  );
}
`,
    },
    async testar({ Componente, modo, traduzir }) {
      const { teste, texto, problema } = abrir(<Componente />, { modo, traduzir });
      try {
        if (problema) return problema;
        const botao = () => acharBotao(teste.container, modo);
        if (!botao()) return quase('Cadê o botão da porta?');
        const rangeu = (vezes) => texto().includes(`rangeu ${vezes}`);
        for (const [vez, esperado] of [
          [1, 1],
          [2, 1],
          [3, 2],
        ]) {
          teste.clicar(botao());
          await esperarAte(() => teste.erro || rangeu(esperado), 300);
          if (teste.erro) return erro(traduzir(teste.erro));
          if (!rangeu(esperado)) {
            if (vez === 1) {
              return quase(
                'A porta abriu e o rangido não contou. Com `[]` no fim, o efeito roda uma vez só. Coloque nessa lista o que ele precisa vigiar: `[aberta]`.'
              );
            }
            return quase(`Depois de abrir, fechar e abrir de novo, o rangido devia estar em ${esperado}.`);
          }
        }
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'mensageiro-json',
    fase: 'mensageiro',
    componente: 'Mapa',
    arquivo: 'Mapa.jsx',
    marca: 'setSalas(resposta)',
    pista: 'A resposta do fetch precisa do .json().',
    missao: 'O corvo trouxe o mapa, mas a tela quebra quando ele chega.',
    rotas: { '/api/salas': [{ nome: 'Cripta' }, { nome: 'Biblioteca' }] },
    codigo: {
      web: `import { useEffect, useState } from 'react';

export function Mapa() {
  const [salas, setSalas] = useState([]);

  useEffect(() => {
    fetch('/api/salas').then((resposta) => setSalas(resposta));
  }, []);

  return (
    <ul>
      {salas.map((sala) => (
        <li key={sala.nome}>{sala.nome}</li>
      ))}
    </ul>
  );
}
`,
      mobile: `import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

export function Mapa() {
  const [salas, setSalas] = useState([]);

  useEffect(() => {
    fetch('/api/salas').then((resposta) => setSalas(resposta));
  }, []);

  return (
    <View>
      {salas.map((sala) => (
        <Text key={sala.nome}>{sala.nome}</Text>
      ))}
    </View>
  );
}
`,
    },
    async testar({ Componente, modo, traduzir, montar }) {
      const servidor = criarServidor({ '/api/salas': [{ nome: 'Cripta' }, { nome: 'Biblioteca' }] });
      let Mapa;
      try {
        Mapa = montar({ fetch: servidor.fetch }) ?? Componente;
      } catch (e) {
        return erro(traduzir(e));
      }
      const { teste, texto, problema } = abrir(<Mapa />, { modo, traduzir });
      try {
        if (problema) return problema;
        if (servidor.pedidos.length === 0) return quase("O corvo nem saiu: chame `fetch('/api/salas')` dentro do useEffect.");
        servidor.entregar();
        const chegou = () => texto().includes('cripta') && texto().includes('biblioteca');
        await esperarAte(() => teste.erro || chegou(), 600);
        if (teste.erro) {
          if (/map/.test(String(teste.erro.message))) {
            return quase(
              'Quando o mapa chegou, a tela quebrou no `salas.map`. A resposta do fetch vem embrulhada: abra antes de guardar, com `.then((resposta) => resposta.json())` e depois `.then((dados) => setSalas(dados))`.'
            );
          }
          return erro(traduzir(teste.erro));
        }
        if (!chegou()) return quase('O mapa chegou, mas as salas não apareceram na tela.');
        return ok('Consertado!');
      } finally {
        servidor.desligar();
        teste.desmontar();
      }
    },
  },
  {
    id: 'guardiao-igual',
    fase: 'guardiao',
    componente: 'Dragao',
    arquivo: 'Dragao.jsx',
    marca: 'energia = 0',
    pista: 'Um = guarda, === compara.',
    missao: 'Com a energia em 0, o dragão devia aparecer Dormindo. Com energia, Acordado.',
    props: { energia: 0 },
    codigo: {
      web: `export function Dragao({ energia }) {
  return <p>{energia = 0 ? 'Dormindo' : 'Acordado'}</p>;
}
`,
      mobile: `import { Text } from 'react-native';

export function Dragao({ energia }) {
  return <Text>{energia = 0 ? 'Dormindo' : 'Acordado'}</Text>;
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      for (const [energia, esperado] of [
        [0, 'dormindo'],
        [5, 'acordado'],
      ]) {
        const { teste, texto, problema } = abrir(<Componente energia={energia} />, { modo, traduzir });
        try {
          if (problema) return problema;
          if (texto() !== esperado) {
            return quase(
              `Com energia ${energia}, o dragão apareceu "${texto()}". Um \`=\` sozinho guarda um valor; pra comparar, use \`===\` (ou \`<=\`).`
            );
          }
        } finally {
          teste.desmontar();
        }
      }
      return ok('Consertado!');
    },
  },
];
