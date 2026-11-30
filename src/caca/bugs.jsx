import { useState } from 'react';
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

// o texto do primeiro elemento que começa assim (sem contar o resto da tela)
function lerLinha(container, comeco) {
  const inicio = normalizar(comeco);
  const linha = [...container.querySelectorAll('p, span, li, h2')].find((elemento) =>
    normalizar(elemento.textContent).startsWith(inicio)
  );
  return linha ? normalizar(linha.textContent) : '';
}

// o desenharEscondido marca um espião só; assim ele marca todos
const juntarEspioes = (...espioes) => ({
  set desenhando(valor) {
    espioes.forEach((espiao) => (espiao.desenhando = valor));
  },
});

const ultimaChamada = (espiao) => espiao.argumentos[espiao.argumentos.length - 1] ?? [];

// a resposta não chega na hora: dá tempo da tela desenhar (e quebrar) enquanto espera
const esperarOCorvo = (teste) => esperarAte(() => teste.erro, 60);

// roda o código de novo com o relógio de mentira: o tempo só anda quando o teste manda
function montarComRelogio(montar, Componente) {
  const relogio = criarRelogio();
  const Montado = montar(relogio.ambiente) ?? Componente;
  return { relogio, Montado, andar: (ms) => relogio.avancar(ms, (funcao) => flushSync(funcao)) };
}

// deixa o teste trocar uma prop com o componente já na tela
function Trocador({ Componente, prop, inicial, controle, ...resto }) {
  const [valor, setValor] = useState(inicial);
  controle.trocar = setValor;
  return <Componente {...resto} {...{ [prop]: valor }} />;
}

// o que os servidores de mentira respondem
const CARTA = { de: 'Lia', texto: 'O tesouro está embaixo da terceira tocha.' };
const RECOMPENSAS = {
  total: 2,
  recompensas: [
    { id: 1, nome: 'Anel de prata' },
    { id: 2, nome: 'Botas velozes' },
  ],
};
const PREVISAO = { ceu: 'chuva de sapos' };

const MAGIAS = ['Bola de fogo', 'Raio', 'Escudo de gelo'];
const INIMIGOS = ['Rato gigante', 'Lodo verde', 'Morcego vampiro'];
const SALAS = ['Cripta antiga', 'Biblioteca', 'Forja do anão', 'Cripta real'];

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
    id: 'ouro-dobrado',
    fase: 'tocha',
    componente: 'Cofre',
    arquivo: 'Cofre.jsx',
    marca: 'setOuro(ouro + 10)',
    pista: 'Dentro do clique, o ouro ainda é o valor de antes.',
    missao: 'O baú tem duas bolsas de 10 moedas. Abrir devia dar 20 de ouro, mas só entram 10.',
    codigo: {
      web: `import { useState } from 'react';

export function Cofre() {
  const [ouro, setOuro] = useState(0);

  function abrirBau() {
    // uma bolsa de 10 e mais outra de 10
    setOuro(ouro + 10);
    setOuro(ouro + 10);
  }

  return (
    <div>
      <p>Ouro: {ouro}</p>
      <button onClick={abrirBau}>Abrir baú</button>
    </div>
  );
}
`,
      mobile: `import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

export function Cofre() {
  const [ouro, setOuro] = useState(0);

  function abrirBau() {
    // uma bolsa de 10 e mais outra de 10
    setOuro(ouro + 10);
    setOuro(ouro + 10);
  }

  return (
    <View>
      <Text>Ouro: {ouro}</Text>
      <Pressable onPress={abrirBau}>
        <Text>Abrir baú</Text>
      </Pressable>
    </View>
  );
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const { teste, problema } = abrir(<Componente />, { modo, traduzir });
      try {
        if (problema) return problema;
        const ouro = () => lerLinha(teste.container, 'Ouro').match(/\d+/)?.[0];
        if (ouro() !== '0') return quase('O cofre devia começar com 0 de ouro.');
        const botao = acharBotao(teste.container, modo);
        if (!botao) return quase('Cadê o botão do baú?');
        teste.clicar(botao);
        if (teste.erro) return erro(traduzir(teste.erro));
        if (ouro() === '10') {
          return quase(
            'Entraram só 10 moedas. As duas linhas fazem a mesma conta, 0 + 10: dentro do clique, o `ouro` ainda é o de antes, porque o estado só muda quando a tela desenha de novo. O set também aceita uma função, que recebe o valor mais novo.'
          );
        }
        if (ouro() !== '20') return quase(`Depois de abrir o baú, o cofre ficou com ${ouro() ?? 'nada'} de ouro. Era pra ter 20.`);
        teste.clicar(botao);
        if (ouro() !== '40') return quase(`Abrindo de novo, o ouro foi pra ${ouro() ?? 'nada'}. Cada baú vale 20: era pra ter 40.`);
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'ficha-sem-nome',
    fase: 'tocha',
    componente: 'Ficha',
    arquivo: 'Ficha.jsx',
    marca: 'setHeroi({',
    pista: 'O set troca o objeto inteiro.',
    missao: 'Subir de nível devia mudar só o nível da Lia. Depois do clique, ela perde o nome e a classe.',
    codigo: {
      web: `import { useState } from 'react';

export function Ficha() {
  const [heroi, setHeroi] = useState({ nome: 'Lia', classe: 'maga', nivel: 1 });

  return (
    <div>
      <p>{heroi.nome}, a {heroi.classe}</p>
      <p>Nível {heroi.nivel}</p>
      <button onClick={() => setHeroi({ nivel: heroi.nivel + 1 })}>Subir de nível</button>
    </div>
  );
}
`,
      mobile: `import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

export function Ficha() {
  const [heroi, setHeroi] = useState({ nome: 'Lia', classe: 'maga', nivel: 1 });

  return (
    <View>
      <Text>{heroi.nome}, a {heroi.classe}</Text>
      <Text>Nível {heroi.nivel}</Text>
      <Pressable onPress={() => setHeroi({ nivel: heroi.nivel + 1 })}>
        <Text>Subir de nível</Text>
      </Pressable>
    </View>
  );
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const { teste, texto, problema } = abrir(<Componente />, { modo, traduzir });
      try {
        if (problema) return problema;
        if (!texto().startsWith('lia a maga nivel 1')) return quase('A ficha devia começar com "Lia, a maga" e "Nível 1".');
        const botao = acharBotao(teste.container, modo);
        if (!botao) return quase('Cadê o botão de subir de nível?');
        for (const nivel of [2, 3]) {
          teste.clicar(botao);
          if (teste.erro) return erro(traduzir(teste.erro));
          if (!texto().includes(`nivel ${nivel}`)) return quase(`Depois de subir, a Lia devia estar no nível ${nivel}.`);
          if (!texto().startsWith('lia a maga')) {
            return quase(
              `A Lia subiu pro nível ${nivel} e ficou sem nome e sem classe. O \`setHeroi\` não junta o novo com o que já tinha: o objeto que você passa entra no lugar do antigo, inteiro. O que não estiver nele some.`
            );
          }
        }
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'mochila-push',
    fase: 'tocha',
    componente: 'Mochila',
    arquivo: 'Mochila.jsx',
    marca: "itens.push('tocha')",
    pista: 'Pro React perceber, a lista precisa ser nova.',
    missao: 'Pegar a tocha devia colocar ela na mochila. O clique acontece, mas a mochila continua igual.',
    codigo: {
      web: `import { useState } from 'react';

export function Mochila() {
  const [itens, setItens] = useState(['corda', 'mapa']);

  function pegarTocha() {
    itens.push('tocha');
    setItens(itens);
  }

  return (
    <div>
      <p>Na mochila: {itens.join(', ')}</p>
      <button onClick={pegarTocha}>Pegar a tocha</button>
    </div>
  );
}
`,
      mobile: `import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

export function Mochila() {
  const [itens, setItens] = useState(['corda', 'mapa']);

  function pegarTocha() {
    itens.push('tocha');
    setItens(itens);
  }

  return (
    <View>
      <Text>Na mochila: {itens.join(', ')}</Text>
      <Pressable onPress={pegarTocha}>
        <Text>Pegar a tocha</Text>
      </Pressable>
    </View>
  );
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const { teste, problema } = abrir(<Componente />, { modo, traduzir });
      try {
        if (problema) return problema;
        const mochila = () => lerLinha(teste.container, 'Na mochila');
        if (mochila() !== 'na mochila corda mapa') return quase('A mochila devia começar com a corda e o mapa.');
        const botao = acharBotao(teste.container, modo);
        if (!botao) return quase('Cadê o botão de pegar a tocha?');
        teste.clicar(botao);
        if (teste.erro) return erro(traduzir(teste.erro));
        const tochas = mochila().split(' ').filter((item) => item === 'tocha').length;
        if (tochas === 0) {
          return quase(
            'A tocha não apareceu na mochila. O `push` mexeu na lista que já existia, e o `setItens` recebeu essa mesma lista de volta: pro React, nada mudou, então ele nem desenha de novo.'
          );
        }
        if (tochas > 1) return quase('Entrou tocha demais: o `push` continua lá, colocando uma a mais antes da lista nova.');
        if (mochila() !== 'na mochila corda mapa tocha') return quase('A corda e o mapa precisam continuar na mochila, com a tocha no fim.');
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'bolsa-zero',
    fase: 'portoes',
    componente: 'Bolsa',
    arquivo: 'Bolsa.jsx',
    marca: '{moedas &&',
    pista: 'O React não desenha false, mas desenha o 0.',
    missao: 'Com a bolsa vazia, a linha das moedas devia sumir. Em vez disso, aparece um 0 perdido.',
    props: { moedas: 0 },
    codigo: {
      web: `export function Bolsa({ moedas }) {
  return (
    <div>
      <p>Bolsa do aventureiro</p>
      {moedas && <p>Moedas: {moedas}</p>}
    </div>
  );
}
`,
      mobile: `import { Text, View } from 'react-native';

export function Bolsa({ moedas }) {
  return (
    <View>
      <Text>Bolsa do aventureiro</Text>
      {moedas && <Text>Moedas: {moedas}</Text>}
    </View>
  );
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      for (const moedas of [0, 7]) {
        const { teste, texto, problema } = abrir(<Componente moedas={moedas} />, { modo, traduzir });
        try {
          if (teste.erro) return problema;
          if (moedas === 0 && texto() === 'bolsa do aventureiro 0') {
            return quase(
              modo === 'web'
                ? 'Com a bolsa vazia, apareceu um 0 perdido. Quando o lado esquerdo do `&&` é falso, o `&&` devolve ele mesmo. O React não desenha false, mas número ele desenha, até o 0.'
                : 'Com a bolsa vazia, apareceu um 0 solto, fora de um `<Text>` (num celular de verdade, isso fecha o app). Quando o lado esquerdo do `&&` é falso, o `&&` devolve ele mesmo, e o 0 é desenhado.'
            );
          }
          if (problema) return problema;
          if (moedas === 0 && texto() !== 'bolsa do aventureiro') return quase('Com a bolsa vazia, só o nome da bolsa aparece.');
          if (moedas === 7 && texto() !== 'bolsa do aventureiro moedas 7') return quase('Com 7 moedas, a bolsa precisa mostrar "Moedas: 7".');
        } finally {
          teste.desmontar();
        }
      }
      return ok('Consertado!');
    },
  },
  {
    id: 'titulo-errado',
    fase: 'portoes',
    componente: 'Heroi',
    arquivo: 'Heroi.jsx',
    marca: 'nivel >= 20',
    pista: 'O primeiro if que der certo é o que vale.',
    missao: 'O Grimbaldo tem nível 31 e é uma lenda viva. Mas a placa dele diz Aventureiro.',
    props: { nome: 'Grimbaldo', nivel: 31 },
    codigo: {
      web: `function titulo(nivel) {
  if (nivel >= 5) return 'Aventureiro';
  if (nivel >= 20) return 'Lenda';
  return 'Novato';
}

export function Heroi({ nome, nivel }) {
  return <p>{nome}: {titulo(nivel)}</p>;
}
`,
      mobile: `import { Text } from 'react-native';

function titulo(nivel) {
  if (nivel >= 5) return 'Aventureiro';
  if (nivel >= 20) return 'Lenda';
  return 'Novato';
}

export function Heroi({ nome, nivel }) {
  return <Text>{nome}: {titulo(nivel)}</Text>;
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const casos = [
        ['Grimbaldo', 31, 'Lenda'],
        ['Tom', 2, 'Novato'],
        ['Lia', 8, 'Aventureiro'],
        ['Bia', 20, 'Lenda'],
        ['Rui', 5, 'Aventureiro'],
      ];
      for (const [nome, nivel, esperado] of casos) {
        const { teste, texto, bruto, problema } = abrir(<Componente nome={nome} nivel={nivel} />, { modo, traduzir });
        try {
          if (problema) return problema;
          if (texto() === normalizar(`${nome}: ${esperado}`)) continue;
          if (nivel > 20 && texto().endsWith('aventureiro')) {
            return quase(
              `Com nível ${nivel}, ${nome} virou Aventureiro. Ele passa no primeiro \`if\` que aparece, e o \`return\` sai da função ali mesmo: o \`if\` da Lenda nunca chega a ser lido.`
            );
          }
          return quase(`Com nível ${nivel}, a placa diz "${bruto()}". Era pra ser ${esperado}.`);
        } finally {
          teste.desmontar();
        }
      }
      return ok('Consertado!');
    },
  },
  {
    id: 'barqueiro',
    fase: 'portoes',
    componente: 'Barqueiro',
    arquivo: 'Barqueiro.jsx',
    marca: 'peso < 100',
    pista: '"Até 100" inclui o próprio 100.',
    missao: 'O barco aguenta até 100 quilos. O Tom pesa 100 certinho, e o barqueiro não deixou ele subir.',
    props: { peso: 100 },
    codigo: {
      web: `export function Barqueiro({ peso }) {
  return <p>{peso < 100 ? 'Pode subir no barco' : 'Pesado demais, o barco afunda'}</p>;
}
`,
      mobile: `import { Text } from 'react-native';

export function Barqueiro({ peso }) {
  return <Text>{peso < 100 ? 'Pode subir no barco' : 'Pesado demais, o barco afunda'}</Text>;
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      for (const [peso, sobe] of [
        [100, true],
        [60, true],
        [101, false],
        [250, false],
      ]) {
        const { teste, texto, problema } = abrir(<Componente peso={peso} />, { modo, traduzir });
        try {
          if (problema) return problema;
          if (texto() === (sobe ? 'pode subir no barco' : 'pesado demais o barco afunda')) continue;
          if (peso === 100) {
            return quase('Com 100 quilos certinho, o barqueiro barrou o Tom. O barco aguenta até 100, então o 100 também pode. Repare no que o `<` faz com o próprio 100.');
          }
          return quase(sobe ? `Com ${peso} quilos, o barco aguenta: era pra deixar subir.` : `Com ${peso} quilos, o barco afunda: era pra barrar.`);
        } finally {
          teste.desmontar();
        }
      }
      return ok('Consertado!');
    },
  },
  {
    id: 'grimorio-chaves',
    fase: 'ponte',
    componente: 'Grimorio',
    arquivo: 'Grimorio.jsx',
    marca: { web: '<li key={magia}>', mobile: '<Text key={magia}>' },
    pista: 'Com chaves, a arrow function precisa de return.',
    missao: 'O grimório devia listar as três magias. As páginas estão em branco.',
    codigo: {
      web: `const MAGIAS = ['Bola de fogo', 'Raio', 'Escudo de gelo'];

export function Grimorio() {
  return (
    <ul>
      {MAGIAS.map((magia) => {
        <li key={magia}>{magia}</li>;
      })}
    </ul>
  );
}
`,
      mobile: `import { Text, View } from 'react-native';

const MAGIAS = ['Bola de fogo', 'Raio', 'Escudo de gelo'];

export function Grimorio() {
  return (
    <View>
      {MAGIAS.map((magia) => {
        <Text key={magia}>{magia}</Text>;
      })}
    </View>
  );
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const { teste, texto, problema } = abrir(<Componente />, { modo, traduzir });
      try {
        if (problema) return problema;
        const faltando = MAGIAS.filter((magia) => !texto().includes(normalizar(magia)));
        if (faltando.length === MAGIAS.length) {
          return quase(
            'As páginas continuam em branco. O `map` passou pelas três magias, mas cada volta não devolveu nada. Repare na diferença entre uma arrow function com parênteses e uma com chaves.'
          );
        }
        if (faltando.length) return quase(`Faltou a magia ${faltando.join(' e ')}.`);
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'ranking-sort',
    fase: 'ponte',
    componente: 'Ranking',
    arquivo: 'Ranking.jsx',
    marca: '.sort()',
    pista: 'Sem ajuda, o sort ordena como se fosse texto.',
    missao: 'O ranking da corrida no labirinto devia ir do tempo mais rápido pro mais lento. Tem um 120 lá em cima.',
    props: { tempos: [95, 120, 8] },
    codigo: {
      web: `export function Ranking({ tempos }) {
  const ordem = [...tempos].sort();

  return (
    <ol>
      {ordem.map((tempo) => (
        <li key={tempo}>{tempo} segundos</li>
      ))}
    </ol>
  );
}
`,
      mobile: `import { Text, View } from 'react-native';

export function Ranking({ tempos }) {
  const ordem = [...tempos].sort();

  return (
    <View>
      {ordem.map((tempo) => (
        <Text key={tempo}>{tempo} segundos</Text>
      ))}
    </View>
  );
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      for (const tempos of [
        [95, 120, 8],
        [300, 45, 1000, 7],
      ]) {
        const { teste, texto, problema } = abrir(<Componente tempos={tempos} />, { modo, traduzir });
        try {
          if (problema) return problema;
          const lista = [...texto().matchAll(/(\d+) segundos/g)].map(([, tempo]) => Number(tempo));
          const certa = [...tempos].sort((a, b) => a - b);
          if (lista.join() === certa.join()) continue;
          if (lista.join() === [...tempos].sort().join()) {
            return quase(
              `O ranking ficou ${lista.join(', ')}. Sem receber nada, o \`sort\` compara os números como se fossem palavras: o "120" vem antes do "8", igual no dicionário, porque o 1 vem antes do 8. Ele aceita uma função que diz como comparar dois tempos.`
            );
          }
          return quase(`O ranking ficou ${lista.join(', ') || 'vazio'}. Era pra ser ${certa.join(', ')}, do mais rápido pro mais lento.`);
        } finally {
          teste.desmontar();
        }
      }
      return ok('Consertado!');
    },
  },
  {
    id: 'radar-objeto',
    fase: 'ponte',
    componente: 'Radar',
    arquivo: 'Radar.jsx',
    marca: '>{inimigo}<',
    pista: 'Cada item da lista é um objeto inteiro.',
    missao: 'O radar devia listar o nome de cada inimigo por perto. Ele quebra assim que liga.',
    codigo: {
      web: `const INIMIGOS = [
  { id: 1, nome: 'Rato gigante', perigo: 2 },
  { id: 2, nome: 'Lodo verde', perigo: 1 },
  { id: 3, nome: 'Morcego vampiro', perigo: 3 },
];

export function Radar() {
  return (
    <ul>
      {INIMIGOS.map((inimigo) => (
        <li key={inimigo.id}>{inimigo}</li>
      ))}
    </ul>
  );
}
`,
      mobile: `import { Text, View } from 'react-native';

const INIMIGOS = [
  { id: 1, nome: 'Rato gigante', perigo: 2 },
  { id: 2, nome: 'Lodo verde', perigo: 1 },
  { id: 3, nome: 'Morcego vampiro', perigo: 3 },
];

export function Radar() {
  return (
    <View>
      {INIMIGOS.map((inimigo) => (
        <Text key={inimigo.id}>{inimigo}</Text>
      ))}
    </View>
  );
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const { teste, texto, problema } = abrir(<Componente />, { modo, traduzir });
      try {
        if (teste.erro && /Objects are not valid|#31/.test(String(teste.erro.message))) {
          return quase(
            'O radar quebrou na hora de mostrar os inimigos. Cada item da lista é um objeto inteiro, com id, nome e perigo, e o JSX não sabe desenhar um objeto. Mostre só o pedaço que importa.'
          );
        }
        if (problema) return problema;
        const faltando = INIMIGOS.filter((inimigo) => !texto().includes(normalizar(inimigo)));
        if (faltando.length) return quase(`O radar ligou, mas não mostrou: ${faltando.join(', ')}. Cada inimigo aparece pelo nome.`);
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'barra-de-vida',
    fase: 'rio',
    conceito: 'estilos',
    componente: 'BarraDeVida',
    arquivo: 'BarraDeVida.jsx',
    marca: 'width: vida',
    pista: 'Número sozinho no width vira pixel.',
    missao: 'A barra devia mostrar quanto de vida o herói tem. Com 70 de 100, ela aparece quase vazia.',
    props: { vida: 70 },
    codigo: {
      web: `export function BarraDeVida({ vida }) {
  return (
    <div style={{ width: '100%', height: 14, background: '#3e2731' }}>
      <div style={{ width: vida, height: '100%', background: '#e43b44' }} />
    </div>
  );
}
`,
      mobile: `import { View } from 'react-native';

export function BarraDeVida({ vida }) {
  return (
    <View style={{ width: '100%', height: 14, backgroundColor: '#3e2731' }}>
      <View style={{ width: vida, height: '100%', backgroundColor: '#e43b44' }} />
    </View>
  );
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      for (const vida of [70, 25]) {
        const { teste, problema } = abrir(<Componente vida={vida} />, { modo, traduzir }, { largura: 300 });
        try {
          if (problema) return problema;
          const barra = teste.container.firstElementChild;
          const cheia = barra?.firstElementChild;
          if (!cheia) return quase('A barra precisa da parte vermelha, dentro da barra de fundo.');
          const largura = cheia.getBoundingClientRect().width;
          const parte = largura / barra.getBoundingClientRect().width;
          if (Math.abs(parte - vida / 100) <= 0.02) continue;
          if (Math.abs(largura - vida) < 1) {
            return quase(
              `Com ${vida} de vida, a barra encheu só ${Math.round(parte * 100)}%. Um número sozinho no \`width\` vira pixels: são ${vida} pixels, e não ${vida}% da barra.`
            );
          }
          return quase(`Com ${vida} de vida, a barra encheu ${Math.round(parte * 100)}%. Era pra encher ${vida}%.`);
        } finally {
          teste.desmontar();
        }
      }
      return ok('Consertado!');
    },
  },
  {
    id: 'pergaminho-ordem',
    fase: 'rio',
    conceito: 'estilos',
    componente: 'Pergaminho',
    arquivo: 'Pergaminho.jsx',
    marca: { web: "color: 'gold', ...base", mobile: '[estilos.titulo, estilos.base]' },
    pista: 'Quando o mesmo estilo aparece duas vezes, vale o último.',
    missao: 'O título do pergaminho devia sair dourado. Ele sai branco, igual o resto do texto.',
    codigo: {
      web: `const base = { color: 'white', fontSize: 14 };

export function Pergaminho() {
  return (
    <div>
      <p style={{ color: 'gold', ...base }}>Feitiço proibido</p>
      <p style={base}>Leia com cuidado.</p>
    </div>
  );
}
`,
      mobile: `import { StyleSheet, Text, View } from 'react-native';

const estilos = StyleSheet.create({
  base: { color: 'white', fontSize: 14 },
  titulo: { color: 'gold' },
});

export function Pergaminho() {
  return (
    <View>
      <Text style={[estilos.titulo, estilos.base]}>Feitiço proibido</Text>
      <Text style={estilos.base}>Leia com cuidado.</Text>
    </View>
  );
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const { teste, problema } = abrir(<Componente />, { modo, traduzir });
      try {
        if (problema) return problema;
        const textos = [...teste.container.querySelectorAll(modo === 'web' ? 'p' : '[data-rn="Text"]')];
        const titulo = textos.find((elemento) => normalizar(elemento.textContent) === 'feitico proibido');
        if (!titulo) return quase('Cadê o título "Feitiço proibido"?');
        const estilo = getComputedStyle(titulo);
        if (estilo.color !== 'rgb(255, 215, 0)') {
          if (estilo.color === 'rgb(255, 255, 255)') {
            return quase(
              modo === 'web'
                ? 'O título saiu branco, mesmo com o dourado escrito ali. O `...base` também traz uma cor, e num objeto, quando a mesma chave aparece duas vezes, a última passa por cima.'
                : 'O título saiu branco, mesmo com o dourado ali. O `estilos.base` também traz uma cor, e numa lista de estilos, quem vem depois passa por cima de quem veio antes.'
            );
          }
          return quase("O título precisa sair dourado ('gold').");
        }
        if (estilo.fontSize !== '14px') return quase('O título ficou dourado, mas perdeu o tamanho de letra do base.');
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'estante-embrulhada',
    fase: 'rio',
    componente: 'Estante',
    arquivo: 'Estante.jsx',
    marca: { web: '<div>', mobile: '<View>' },
    pista: 'O flex só arruma os filhos diretos.',
    missao: 'Os três itens deviam ficar espalhados pela estante, um em cada ponta e um no meio. Estão todos amontoados num canto.',
    codigo: {
      web: `export function Estante() {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <div>
        <span>Elmo</span>
        <span>Escudo</span>
        <span>Espada</span>
      </div>
    </div>
  );
}
`,
      mobile: `import { Text, View } from 'react-native';

export function Estante() {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <View>
        <Text>Elmo</Text>
        <Text>Escudo</Text>
        <Text>Espada</Text>
      </View>
    </View>
  );
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const { teste, problema } = abrir(<Componente />, { modo, traduzir }, { largura: 320 });
      try {
        if (problema) return problema;
        const estante = teste.container.firstElementChild;
        const textos = [...teste.container.querySelectorAll(modo === 'web' ? 'span' : '[data-rn="Text"]')];
        const itens = ['Elmo', 'Escudo', 'Espada'].map((nome) => textos.find((elemento) => elemento.textContent.trim() === nome));
        if (!estante || itens.some((item) => !item)) return quase('A estante precisa dos três itens: Elmo, Escudo e Espada.');
        const caixa = estante.getBoundingClientRect();
        const [elmo, escudo, espada] = itens.map((item) => item.getBoundingClientRect());
        const emFila =
          Math.abs(elmo.top - escudo.top) < 3 &&
          Math.abs(escudo.top - espada.top) < 3 &&
          elmo.left < escudo.left &&
          escudo.left < espada.left;
        const nasPontas = Math.abs(elmo.left - caixa.left) < 3 && Math.abs(caixa.right - espada.right) < 3;
        if (!emFila || !nasPontas) {
          return quase(
            'Os itens continuam amontoados. O `space-between` está na caixa de fora, só que lá dentro ela tem um filho só: a outra caixa, que embrulha os três. O flex só arruma quem está direto dentro dele.'
          );
        }
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'relogio-congelado',
    fase: 'porta',
    componente: 'Relogio',
    arquivo: 'Relogio.jsx',
    marca: 'setSegundos(segundos + 1)',
    pista: 'O intervalo lembra do segundos do começo.',
    missao: 'O relógio da masmorra devia contar os segundos. Ele chega no 1 e congela.',
    codigo: {
      web: `import { useEffect, useState } from 'react';

export function Relogio() {
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSegundos(segundos + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return <p>Tempo na masmorra: {segundos}s</p>;
}
`,
      mobile: `import { useEffect, useState } from 'react';
import { Text } from 'react-native';

export function Relogio() {
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSegundos(segundos + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return <Text>Tempo na masmorra: {segundos}s</Text>;
}
`,
    },
    testar({ Componente, modo, traduzir, montar }) {
      let tempo;
      try {
        tempo = montarComRelogio(montar, Componente);
      } catch (e) {
        return erro(traduzir(e));
      }
      const { relogio, Montado, andar } = tempo;
      const { teste, texto, problema } = abrir(<Montado />, { modo, traduzir });
      try {
        if (problema) return problema;
        const segundos = () => texto().match(/masmorra (\d+)/)?.[1];
        if (segundos() !== '0') return quase('O relógio devia começar no 0.');
        andar(1000);
        if (relogio.erro) return erro(traduzir(relogio.erro));
        if (segundos() === '0') return quase('O relógio nem saiu do 0. O intervalo precisa somar 1 a cada segundo.');
        andar(3000);
        if (relogio.erro) return erro(traduzir(relogio.erro));
        if (segundos() === '1') {
          return quase(
            'O relógio foi pro 1 e congelou. O intervalo foi criado uma vez só, quando o relógio apareceu, e a função dele lembra do `segundos` daquela hora: 0. Toda volta ela faz a mesma conta, 0 + 1, em vez de somar em cima do valor mais novo.'
          );
        }
        if (segundos() !== '4') return quase(`Depois de 4 segundos, o relógio marcou ${segundos() ?? 'nada'}.`);
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'bomba-sem-freio',
    fase: 'porta',
    componente: 'Bomba',
    arquivo: 'Bomba.jsx',
    marca: 'setFalta((f) => f - 1)',
    pista: 'Ninguém mandou a contagem parar no zero.',
    missao: 'A bomba do goblin conta 3, 2, 1 e explode. Só que, depois do BUM, ela continua contando.',
    codigo: {
      web: `import { useEffect, useState } from 'react';

export function Bomba() {
  const [falta, setFalta] = useState(3);

  useEffect(() => {
    const id = setInterval(() => setFalta((f) => f - 1), 1000);
    return () => clearInterval(id);
  }, []);

  if (falta === 0) return <p>BUM!</p>;
  return <p>Explode em {falta}...</p>;
}
`,
      mobile: `import { useEffect, useState } from 'react';
import { Text } from 'react-native';

export function Bomba() {
  const [falta, setFalta] = useState(3);

  useEffect(() => {
    const id = setInterval(() => setFalta((f) => f - 1), 1000);
    return () => clearInterval(id);
  }, []);

  if (falta === 0) return <Text>BUM!</Text>;
  return <Text>Explode em {falta}...</Text>;
}
`,
    },
    testar({ Componente, modo, traduzir, montar }) {
      let tempo;
      try {
        tempo = montarComRelogio(montar, Componente);
      } catch (e) {
        return erro(traduzir(e));
      }
      const { relogio, Montado, andar } = tempo;
      const { teste, bruto, problema } = abrir(<Montado />, { modo, traduzir });
      try {
        if (problema) return problema;
        if (bruto() !== 'Explode em 3...') return quase('A bomba devia começar mostrando "Explode em 3...".');
        andar(1000);
        if (relogio.erro) return erro(traduzir(relogio.erro));
        if (bruto() !== 'Explode em 2...') return quase('Depois de 1 segundo, a bomba devia estar em 2.');
        andar(2000);
        if (bruto() !== 'BUM!') return quase(`Depois de 3 segundos, a bomba devia fazer BUM! Ela mostrou "${bruto()}".`);
        andar(4000);
        if (relogio.erro) return erro(traduzir(relogio.erro));
        if (bruto() !== 'BUM!') {
          return quase(
            `Depois do BUM, a bomba voltou a contar e foi parar em "${bruto()}". O intervalo continua batendo, e cada batida tira mais um. A contagem precisa parar no zero.`
          );
        }
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'vigia-corredor',
    fase: 'porta',
    componente: 'Vigia',
    arquivo: 'Vigia.jsx',
    marca: '}, []);',
    pista: 'A lista no fim do efeito diz quando ele começa de novo.',
    missao: 'O vigia trocou de corredor, do norte pro sul. A tela mudou, mas ele continua avisando do norte.',
    props: { corredor: 'norte', avisar: () => {} },
    codigo: {
      web: `import { useEffect } from 'react';

export function Vigia({ corredor, avisar }) {
  useEffect(() => {
    const id = setInterval(() => avisar(corredor), 1000);
    return () => clearInterval(id);
  }, []);

  return <p>De olho no corredor {corredor}</p>;
}
`,
      mobile: `import { useEffect } from 'react';
import { Text } from 'react-native';

export function Vigia({ corredor, avisar }) {
  useEffect(() => {
    const id = setInterval(() => avisar(corredor), 1000);
    return () => clearInterval(id);
  }, []);

  return <Text>De olho no corredor {corredor}</Text>;
}
`,
    },
    testar({ Componente, modo, traduzir, montar }) {
      let tempo;
      try {
        tempo = montarComRelogio(montar, Componente);
      } catch (e) {
        return erro(traduzir(e));
      }
      const { relogio, Montado, andar } = tempo;
      const avisar = criarEspiao();
      const controle = {};
      const { teste, texto, problema } = abrir(
        <Trocador Componente={Montado} prop="corredor" inicial="norte" controle={controle} avisar={avisar.fn} />,
        { modo, traduzir }
      );
      try {
        if (problema) return problema;
        andar(1000);
        if (relogio.erro) return erro(traduzir(relogio.erro));
        if (avisar.chamadas === 0) return quase('O vigia não avisou nada em um segundo. O intervalo dentro do efeito precisa chamar o `avisar`.');
        if (ultimaChamada(avisar)[0] !== 'norte') return quase('O vigia devia começar avisando do corredor norte.');
        flushSync(() => controle.trocar('sul'));
        if (teste.erro) return erro(traduzir(teste.erro));
        if (!texto().includes('corredor sul')) return quase('Depois da troca, a tela devia dizer "De olho no corredor sul".');
        const antes = avisar.chamadas;
        andar(2000);
        if (relogio.erro) return erro(traduzir(relogio.erro));
        const depois = avisar.argumentos.slice(antes).map(([corredor]) => corredor);
        if (depois.length === 0) return quase('Depois da troca de corredor, o vigia parou de avisar.');
        if (depois.every((corredor) => corredor === 'norte')) {
          return quase(
            'A tela já diz sul, mas o vigia continua avisando do norte. O efeito rodou uma vez só, quando o vigia apareceu, e o intervalo lembra do corredor daquela hora. Ele precisa começar de novo quando o corredor mudar.'
          );
        }
        if (depois.includes('norte')) return quase('Agora o vigia avisa do sul, mas o aviso do norte não parou. O intervalo antigo precisa ser limpo.');
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'carta-null',
    fase: 'mensageiro',
    componente: 'Correio',
    arquivo: 'Correio.jsx',
    marca: '{carta.texto}',
    pista: 'Antes do corvo chegar, a carta ainda é null.',
    missao: 'O corvo traz uma carta da Lia. A tela quebra antes mesmo dele chegar.',
    rotas: { '/api/carta': CARTA },
    codigo: {
      web: `import { useEffect, useState } from 'react';

export function Correio() {
  const [carta, setCarta] = useState(null);

  useEffect(() => {
    fetch('/api/carta')
      .then((resposta) => resposta.json())
      .then((dados) => setCarta(dados));
  }, []);

  return <p>{carta.texto}</p>;
}
`,
      mobile: `import { useEffect, useState } from 'react';
import { Text } from 'react-native';

export function Correio() {
  const [carta, setCarta] = useState(null);

  useEffect(() => {
    fetch('/api/carta')
      .then((resposta) => resposta.json())
      .then((dados) => setCarta(dados));
  }, []);

  return <Text>{carta.texto}</Text>;
}
`,
    },
    async testar({ Componente, modo, traduzir, montar }) {
      const servidor = criarServidor({ '/api/carta': CARTA });
      let Correio;
      try {
        Correio = montar({ fetch: servidor.fetch }) ?? Componente;
      } catch (e) {
        return erro(traduzir(e));
      }
      const { teste, texto, problema } = abrir(<Correio />, { modo, traduzir });
      try {
        if (teste.erro && /null/.test(String(teste.erro.message))) {
          return quase(
            'O correio quebrou antes da carta chegar. Na primeira vez que a tela desenha, o fetch nem voltou ainda: a `carta` é null, e null não tem `.texto`. Enquanto ela não chega, mostre outra coisa.'
          );
        }
        if (problema) return problema;
        if (servidor.pedidos.length === 0) return quase("O corvo nem saiu: o `fetch('/api/carta')` precisa continuar no useEffect.");
        await esperarOCorvo(teste);
        if (teste.erro) return erro(traduzir(teste.erro));
        servidor.entregar();
        const chegou = () => texto().includes(normalizar(CARTA.texto));
        await esperarAte(() => teste.erro || chegou(), 600);
        if (teste.erro) return erro(traduzir(teste.erro));
        if (!chegou()) return quase('A carta chegou, mas o texto dela não apareceu na tela.');
        return ok('Consertado!');
      } finally {
        servidor.desligar();
        teste.desmontar();
      }
    },
  },
  {
    id: 'recompensas-embrulhadas',
    fase: 'mensageiro',
    componente: 'Recompensas',
    arquivo: 'Recompensas.jsx',
    marca: 'setLista(dados)',
    pista: 'Confira no comentário o formato da resposta.',
    missao: 'O mural de recompensas busca a lista no servidor. Quando a resposta chega, a tela quebra.',
    rotas: { '/api/recompensas': RECOMPENSAS },
    codigo: {
      web: `import { useEffect, useState } from 'react';

export function Recompensas() {
  const [lista, setLista] = useState([]);

  useEffect(() => {
    // o servidor responde: { total: 2, recompensas: [{ id, nome }, ...] }
    fetch('/api/recompensas')
      .then((resposta) => resposta.json())
      .then((dados) => setLista(dados));
  }, []);

  return (
    <ul>
      {lista.map((item) => (
        <li key={item.id}>{item.nome}</li>
      ))}
    </ul>
  );
}
`,
      mobile: `import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

export function Recompensas() {
  const [lista, setLista] = useState([]);

  useEffect(() => {
    // o servidor responde: { total: 2, recompensas: [{ id, nome }, ...] }
    fetch('/api/recompensas')
      .then((resposta) => resposta.json())
      .then((dados) => setLista(dados));
  }, []);

  return (
    <View>
      {lista.map((item) => (
        <Text key={item.id}>{item.nome}</Text>
      ))}
    </View>
  );
}
`,
    },
    async testar({ Componente, modo, traduzir, montar }) {
      const servidor = criarServidor({ '/api/recompensas': RECOMPENSAS });
      let Recompensas;
      try {
        Recompensas = montar({ fetch: servidor.fetch }) ?? Componente;
      } catch (e) {
        return erro(traduzir(e));
      }
      const { teste, texto, problema } = abrir(<Recompensas />, { modo, traduzir });
      try {
        if (problema) return problema;
        if (servidor.pedidos.length === 0) return quase("A lista nem foi pedida: o `fetch('/api/recompensas')` precisa continuar no useEffect.");
        await esperarOCorvo(teste);
        if (teste.erro) return erro(traduzir(teste.erro));
        servidor.entregar();
        const nomes = RECOMPENSAS.recompensas.map((item) => normalizar(item.nome));
        const chegou = () => nomes.every((nome) => texto().includes(nome));
        await esperarAte(() => teste.erro || chegou(), 600);
        if (teste.erro) {
          if (/map/.test(String(teste.erro.message))) {
            return quase(
              'Quando a resposta chegou, o `lista.map` quebrou: o que veio do servidor não é uma lista, é um objeto que tem a lista dentro. Confira no comentário o formato da resposta.'
            );
          }
          return erro(traduzir(teste.erro));
        }
        if (!chegou()) return quase('A resposta chegou, mas as recompensas não apareceram na tela.');
        return ok('Consertado!');
      } finally {
        servidor.desligar();
        teste.desmontar();
      }
    },
  },
  {
    id: 'bola-de-cristal',
    fase: 'mensageiro',
    componente: 'BolaDeCristal',
    arquivo: 'BolaDeCristal.jsx',
    marca: 'setPrevisao(dados)',
    pista: 'Alguém precisa avisar que a consulta terminou.',
    missao: 'A bola de cristal devia mostrar a previsão de amanhã. O servidor responde, mas ela fica consultando pra sempre.',
    dica: 'Pra fazer duas coisas dentro do then, a arrow function precisa de chaves: `(dados) => { ... }`.',
    rotas: { '/api/previsao': PREVISAO },
    codigo: {
      web: `import { useEffect, useState } from 'react';

export function BolaDeCristal() {
  const [previsao, setPrevisao] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    fetch('/api/previsao')
      .then((resposta) => resposta.json())
      .then((dados) => setPrevisao(dados));
  }, []);

  if (carregando) return <p>Consultando os espíritos...</p>;
  return <p>Amanhã: {previsao.ceu}</p>;
}
`,
      mobile: `import { useEffect, useState } from 'react';
import { Text } from 'react-native';

export function BolaDeCristal() {
  const [previsao, setPrevisao] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    fetch('/api/previsao')
      .then((resposta) => resposta.json())
      .then((dados) => setPrevisao(dados));
  }, []);

  if (carregando) return <Text>Consultando os espíritos...</Text>;
  return <Text>Amanhã: {previsao.ceu}</Text>;
}
`,
    },
    async testar({ Componente, modo, traduzir, montar }) {
      const servidor = criarServidor({ '/api/previsao': PREVISAO });
      let Bola;
      try {
        Bola = montar({ fetch: servidor.fetch }) ?? Componente;
      } catch (e) {
        return erro(traduzir(e));
      }
      const { teste, texto, problema } = abrir(<Bola />, { modo, traduzir });
      try {
        if (problema) return problema;
        if (servidor.pedidos.length === 0) return quase("A bola nem consultou: o `fetch('/api/previsao')` precisa continuar no useEffect.");
        await esperarOCorvo(teste);
        if (teste.erro) return erro(traduzir(teste.erro));
        servidor.entregar();
        const chegou = () => texto().includes('amanha chuva de sapos');
        await esperarAte(() => teste.erro || chegou(), 600);
        if (teste.erro) return erro(traduzir(teste.erro));
        if (!chegou()) {
          if (texto().includes('consultando')) {
            return quase(
              'A resposta chegou e a bola continua consultando. A previsão foi guardada, mas o `carregando` ficou true pra sempre: ninguém mudou ele quando a resposta chegou.'
            );
          }
          return quase('A resposta chegou, mas a previsão não apareceu: era pra mostrar "Amanhã: chuva de sapos".');
        }
        return ok('Consertado!');
      } finally {
        servidor.desligar();
        teste.desmontar();
      }
    },
  },
  {
    id: 'cura-maxima',
    fase: 'guardiao',
    componente: 'Curandeira',
    arquivo: 'Curandeira.jsx',
    marca: 'setVida(vida + 30)',
    pista: 'A cura precisa de um teto.',
    missao: 'A curandeira cura 30 de vida por vez, e ninguém devia passar do máximo, que é 100. Depois de umas curas, o herói fica com 110.',
    codigo: {
      web: `import { useState } from 'react';

const VIDA_MAXIMA = 100;

export function Curandeira() {
  const [vida, setVida] = useState(50);

  return (
    <div>
      <p>Vida: {vida} de {VIDA_MAXIMA}</p>
      <button onClick={() => setVida(vida + 30)}>Curar</button>
    </div>
  );
}
`,
      mobile: `import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

const VIDA_MAXIMA = 100;

export function Curandeira() {
  const [vida, setVida] = useState(50);

  return (
    <View>
      <Text>Vida: {vida} de {VIDA_MAXIMA}</Text>
      <Pressable onPress={() => setVida(vida + 30)}>
        <Text>Curar</Text>
      </Pressable>
    </View>
  );
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const { teste, problema } = abrir(<Componente />, { modo, traduzir });
      try {
        if (problema) return problema;
        const vida = () => lerLinha(teste.container, 'Vida').match(/vida (\d+) de 100/)?.[1];
        if (vida() !== '50') return quase('O herói devia começar com "Vida: 50 de 100".');
        const botao = acharBotao(teste.container, modo);
        if (!botao) return quase('Cadê o botão de curar?');
        for (const esperado of ['80', '100', '100']) {
          teste.clicar(botao);
          if (teste.erro) return erro(traduzir(teste.erro));
          if (vida() === esperado) continue;
          if (Number(vida()) > 100) {
            return quase(
              `A vida foi pra ${vida()} de 100. A cura soma 30 sem olhar o máximo: quando a conta passar do teto, a vida precisa parar nele.`
            );
          }
          return quase(`Depois de curar, a vida ficou em ${vida() ?? 'nada'}. Era pra ser ${esperado}: cura 30 e para no 100.`);
        }
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'duelo-disabled',
    fase: 'guardiao',
    componente: 'Duelo',
    arquivo: 'Duelo.jsx',
    marca: "disabled={vez === 'heroi'}",
    pista: 'Com disabled true, o botão fica bloqueado.',
    missao: 'No duelo, o herói só pode atacar na vez dele. Mas o botão de atacar fica bloqueado justo na vez do herói.',
    codigo: {
      web: `import { useState } from 'react';

export function Duelo() {
  const [vez, setVez] = useState('heroi');
  const [golpes, setGolpes] = useState(0);

  function atacar() {
    setGolpes(golpes + 1);
    setVez('dragao');
  }

  return (
    <div>
      <p>Golpes no dragão: {golpes}</p>
      <p>Vez do {vez === 'heroi' ? 'herói' : 'dragão'}</p>
      <button onClick={atacar} disabled={vez === 'heroi'}>Atacar</button>
      <button onClick={() => setVez('heroi')}>O dragão já jogou</button>
    </div>
  );
}
`,
      mobile: `import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

export function Duelo() {
  const [vez, setVez] = useState('heroi');
  const [golpes, setGolpes] = useState(0);

  function atacar() {
    setGolpes(golpes + 1);
    setVez('dragao');
  }

  return (
    <View>
      <Text>Golpes no dragão: {golpes}</Text>
      <Text>Vez do {vez === 'heroi' ? 'herói' : 'dragão'}</Text>
      <Pressable onPress={atacar} disabled={vez === 'heroi'}>
        <Text>Atacar</Text>
      </Pressable>
      <Pressable onPress={() => setVez('heroi')}>
        <Text>O dragão já jogou</Text>
      </Pressable>
    </View>
  );
}
`,
    },
    testar({ Componente, modo, traduzir }) {
      const { teste, problema } = abrir(<Componente />, { modo, traduzir });
      try {
        if (problema) return problema;
        const atacar = () => acharBotaoPeloTexto(teste.container, modo, 'Atacar');
        const passar = () => acharBotaoPeloTexto(teste.container, modo, 'dragão já jogou');
        const golpes = () => lerLinha(teste.container, 'Golpes').match(/\d+/)?.[0];
        if (!atacar() || !passar()) return quase('O duelo precisa dos dois botões: Atacar e O dragão já jogou.');
        if (atacar().disabled) {
          return quase('Na vez do herói, o Atacar está bloqueado. O `disabled` bloqueia o botão quando a condição dá true: repare em quando ela dá true aqui.');
        }
        teste.clicar(atacar());
        if (teste.erro) return erro(traduzir(teste.erro));
        if (golpes() !== '1') return quase('O herói atacou, mas o golpe não contou.');
        if (!atacar().disabled) return quase('Na vez do dragão, o herói ainda consegue atacar. O Atacar precisa ficar bloqueado quando a vez não é dele.');
        teste.clicar(passar());
        if (atacar().disabled) return quase('O dragão já jogou e a vez voltou pro herói, mas o Atacar continua bloqueado.');
        teste.clicar(atacar());
        if (golpes() !== '2') return quase('Na vez seguinte do herói, o ataque não contou.');
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
  {
    id: 'busca-maiuscula',
    fase: 'guardiao',
    componente: 'BuscaDeSalas',
    arquivo: 'BuscaDeSalas.jsx',
    marca: 'sala.includes(busca)',
    pista: 'Pro includes, C e c são letras diferentes.',
    missao: 'A busca de salas não acha nada quando a pessoa digita "cripta", mesmo tendo duas criptas no mapa.',
    codigo: {
      web: `import { useState } from 'react';

const SALAS = ['Cripta antiga', 'Biblioteca', 'Forja do anão', 'Cripta real'];

export function BuscaDeSalas() {
  const [busca, setBusca] = useState('');
  const achadas = SALAS.filter((sala) => sala.includes(busca));

  return (
    <div>
      <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Procurar sala" />
      {achadas.map((sala) => (
        <p key={sala}>{sala}</p>
      ))}
    </div>
  );
}
`,
      mobile: `import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

const SALAS = ['Cripta antiga', 'Biblioteca', 'Forja do anão', 'Cripta real'];

export function BuscaDeSalas() {
  const [busca, setBusca] = useState('');
  const achadas = SALAS.filter((sala) => sala.includes(busca));

  return (
    <View>
      <TextInput value={busca} onChangeText={setBusca} placeholder="Procurar sala" />
      {achadas.map((sala) => (
        <Text key={sala}>{sala}</Text>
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
        const campo = teste.container.querySelector('input');
        if (!campo) return quase('Cadê o campo da busca?');
        const aparecem = () => SALAS.filter((sala) => texto().includes(normalizar(sala)));
        if (aparecem().length !== SALAS.length) return quase('Com a busca vazia, todas as salas aparecem.');
        for (const [digitado, esperadas] of [
          ['cripta', ['Cripta antiga', 'Cripta real']],
          ['FORJA', ['Forja do anão']],
          ['bib', ['Biblioteca']],
          ['', SALAS],
        ]) {
          teste.digitar(campo, digitado);
          if (teste.erro) return erro(traduzir(teste.erro));
          const achadas = aparecem();
          if (achadas.join() === esperadas.join()) continue;
          if (digitado === 'cripta' && achadas.length === 0) {
            return quase(
              'Digitando "cripta", nenhuma sala apareceu. As salas começam com letra maiúscula, e pro `includes`, C e c são letras diferentes. A busca precisa ignorar maiúscula e minúscula dos dois lados.'
            );
          }
          return quase(
            `Digitando "${digitado}", ${achadas.length ? `apareceu: ${achadas.join(', ')}` : 'nenhuma sala apareceu'}. Era pra aparecer: ${esperadas.join(', ')}.`
          );
        }
        return ok('Consertado!');
      } finally {
        teste.desmontar();
      }
    },
  },
];
