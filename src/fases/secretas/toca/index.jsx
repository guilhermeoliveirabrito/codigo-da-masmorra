import {
  acharPecas,
  acharTextoSolto,
  desenharEscondido,
  erro,
  mensagemTextoSolto,
  normalizar,
  ok,
  quase,
} from '../../../motor/testar';
import { BUGADO } from '../../../pixel/desenhos';
import { BUGS_PRA_TOCA } from '../../../secretas';
import { CenaToca } from './CenaToca';

const COMENTARIO = `// O Bugado anota aqui tudo que ele roubou da turma.
// O <Item nome="coroa" /> mostra um item do tesouro.
// O código é dele, então tem 5 bugs. Conserte até a lista aparecer
// com o contador certo e o Devolver tirar cada item dela.`;

const ROUBADOS = ['coroa', 'oculos', 'chapeu'];

export const salaToca = {
  id: 'toca',
  secreta: true,
  titulo: 'A toca do Bugado',
  conceito: 'consertar bugs',
  elenco: ['lia', 'tom'],
  componente: 'Tesouro',
  arquivo: 'Tesouro.jsx',
  Cena: CenaToca,
  icone: BUGADO,
  conquista: 'toca',
  item: 'bugadinho',
  pista: `Pegadas de goblin. O Bugado vive dizendo que ninguém nunca consertou ${BUGS_PRA_TOCA} bugs numa rodada só da Caça aos bugs.`,
  premio: 'O Bugadinho, primo do Bugado, agora anda com vocês. Dá pra tirar ou pôr ele de volta na loja.',

  falas: [
    { quem: 'lia', texto: 'Então é aqui que o Bugado esconde o que rouba! Minha coroa, os óculos do Tom, o chapéu do Guarda...' },
    { quem: 'tom', texto: 'Ele anota tudo num componente, mas o código dele é só bug. Conserta pra gente devolver as coisas?' },
  ],
  objetivo: {
    web: 'O `Tesouro` do Bugado tem 5 bugs. Conserte até aparecerem os 3 itens com o contador certo, e cada botão Devolver tirar o seu item da lista.',
    mobile: 'O `Tesouro` do Bugado tem 5 bugs. Conserte até aparecerem os 3 itens com o contador certo, e cada botão Devolver tirar o seu item da lista.',
  },

  codigoInicial: {
    web: `import { useState } from 'react';
import { Item } from 'masmorra';

${COMENTARIO}

const ROUBADOS = ['coroa', 'óculos', 'chapéu'];

export function Tesouro() {
  const [itens, setItens] = useState(ROUBADOS);

  function devolver(item) {
    itens.splice(itens.indexOf(item), 1);
  }

  return (
    <div>
      <p>Itens roubados: {itens.lenght}</p>
      {itens.forEach((item) => (
        <div>
          <Item nome={item} />
          <button onclick={() => devolver(item)}>Devolver</button>
        </div>
      ))}
    </div>
  );
}
`,
    mobile: `import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Item } from 'masmorra';

${COMENTARIO}

const ROUBADOS = ['coroa', 'óculos', 'chapéu'];

export function Tesouro() {
  const [itens, setItens] = useState(ROUBADOS);

  function devolver(item) {
    itens.splice(itens.indexOf(item), 1);
  }

  return (
    <View>
      <Text>Itens roubados: {itens.lenght}</Text>
      {itens.forEach((item) => (
        <View style={{ flexDirection: 'row' }}>
          <Item nome={item} />
          <Pressable onpress={() => devolver(item)}>
            <Text>Devolver</Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}
`,
  },

  passos: {
    web: [
      'O contador não mostra número nenhum: confira como se escreve o tamanho de uma lista.',
      'A lista não aparece: qual função de lista devolve os componentes pro JSX?',
      'Cada item da lista precisa de uma `key` única.',
      'O clique não chega no `devolver`: olhe as maiúsculas do evento.',
      'O `devolver` mexe na lista sem avisar o React: use o `setItens` com uma lista nova.',
    ],
    mobile: [
      'O contador não mostra número nenhum: confira como se escreve o tamanho de uma lista.',
      'A lista não aparece: qual função de lista devolve os componentes pro JSX?',
      'Cada item da lista precisa de uma `key` única.',
      'O toque não chega no `devolver`: olhe as maiúsculas do evento.',
      'O `devolver` mexe na lista sem avisar o React: use o `setItens` com uma lista nova.',
    ],
  },

  dicas: [
    'O tamanho de uma lista é `itens.length` (o Bugado trocou duas letras). E a lista some porque o `forEach` não devolve nada: troque por `itens.map(...)`.',
    {
      web: 'Com o `map`, cada item precisa de uma `key` única, e o nome serve: `<div key={item}>`. O evento é `onClick`, com C maiúsculo.',
      mobile: "Com o `map`, cada item precisa de uma `key` única, e o nome serve: `<View key={item} style={{ flexDirection: 'row' }}>`. O evento é `onPress`, com P maiúsculo.",
    },
    'O `splice` muda a lista do estado sem avisar o React. Crie uma lista nova, sem o item, e entregue pro set: `setItens(itens.filter((outro) => outro !== item))`.',
  ],

  solucao: {
    web: `import { useState } from 'react';
import { Item } from 'masmorra';

const ROUBADOS = ['coroa', 'óculos', 'chapéu'];

export function Tesouro() {
  const [itens, setItens] = useState(ROUBADOS);

  function devolver(item) {
    setItens(itens.filter((outro) => outro !== item));
  }

  return (
    <div>
      <p>Itens roubados: {itens.length}</p>
      {itens.map((item) => (
        <div key={item}>
          <Item nome={item} />
          <button onClick={() => devolver(item)}>Devolver</button>
        </div>
      ))}
    </div>
  );
}`,
    mobile: `import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Item } from 'masmorra';

const ROUBADOS = ['coroa', 'óculos', 'chapéu'];

export function Tesouro() {
  const [itens, setItens] = useState(ROUBADOS);

  function devolver(item) {
    setItens(itens.filter((outro) => outro !== item));
  }

  return (
    <View>
      <Text>Itens roubados: {itens.length}</Text>
      {itens.map((item) => (
        <View key={item} style={{ flexDirection: 'row' }}>
          <Item nome={item} />
          <Pressable onPress={() => devolver(item)}>
            <Text>Devolver</Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}`,
  },

  aprendeu:
    'Consertar código é ler com calma e resolver um erro por vez: o nome certo das coisas (`length`, a maiúscula do evento), o `map` que devolve a lista pro JSX, a `key` de cada item e o estado que só muda pelo set, com uma lista nova.',

  verificar({ Componente, modo, traduzir, avisos, codigo }) {
    const teste = desenharEscondido(<Componente />);
    const itens = () => acharPecas(teste.container, 'item').map((item) => item.dataset.nome);
    const botoes = () => [...teste.container.querySelectorAll(modo === 'web' ? 'button' : '[data-rn="Pressable"]')];
    const texto = () => normalizar(teste.container.textContent);
    const contador = () => texto().match(/itens roubados (\d+)/)?.[1];
    const evento = modo === 'web' ? 'onClick' : 'onPress';

    try {
      if (teste.erro) return erro(traduzir(teste.erro));

      if (modo === 'mobile') {
        const solto = acharTextoSolto(teste.container);
        if (solto) return quase(mensagemTextoSolto(solto));
      }

      if (!texto().includes('itens roubados')) {
        return quase('O contador "Itens roubados" sumiu. Ele precisa continuar em cima da lista.');
      }
      if (contador() === undefined) {
        return quase(
          'O contador mostra "Itens roubados:" sem número nenhum. Uma propriedade que não existe vira vazio na tela: a que conta os itens de uma lista existe, mas está escrita errado.'
        );
      }
      if (contador() !== '3') return quase(`O contador mostra ${contador()}, mas o Bugado roubou 3 itens.`);

      if (!itens().length) {
        return quase('Nenhum item do tesouro apareceu. O `forEach` passa por cada item, mas não devolve nada pro JSX mostrar. Qual função de lista devolve uma lista nova?');
      }
      if (itens().length !== 3) return quase(`Apareceram ${itens().length} itens, mas o Bugado roubou 3.`);

      const semKey = [...avisos].find((aviso) => aviso.includes('precisa de uma key'));
      if (semKey) {
        return {
          ...quase('A lista apareceu, mas cada item criado pelo `map` precisa de uma `key` única. O nome de cada item é diferente, então serve: `key={item}`.'),
          esconderAvisos: true,
        };
      }

      if (botoes().length !== 3) {
        return quase(`Cada item precisa do seu botão Devolver, e achei ${botoes().length}. Confira se o botão está dentro do \`map\`.`);
      }

      // devolve o do meio: tem que sair ele, e não outro
      teste.clicar(botoes()[1]);
      if (teste.erro) return erro(traduzir(teste.erro));
      if (itens().length === 3) {
        if (new RegExp(`\\b${evento.toLowerCase()}\\s*=`).test(codigo)) {
          return quase(`O ${modo === 'web' ? 'clique' : 'toque'} não chega no \`devolver\`. No React, o nome do evento tem uma maiúscula no meio: \`${evento}\`.`);
        }
        if (/\.(splice|pop|shift|push)\s*\(/.test(codigo)) {
          return quase(
            'O botão chamou o `devolver`, mas a lista na tela não mudou. Mexer na lista do estado (como o `splice` faz) não avisa o React, nem chamando o `setItens` com ela depois: é a mesma lista. Crie uma lista nova, sem o item, com o `filter`.'
          );
        }
        return quase(`O botão não tirou nenhum item da lista. Confira se o \`${evento}\` chama o \`devolver\` e se ele usa o \`setItens\`.`);
      }
      if (itens().length !== 2 || itens().includes(ROUBADOS[1])) {
        return quase('O botão dos óculos devolveu outra coisa. Cada botão precisa devolver o item da própria linha: `() => devolver(item)`.');
      }
      if (contador() !== '2') return quase('Um item saiu da lista, mas o contador não acompanhou. Ele tem que contar a lista do estado: `itens.length`.');

      for (let vez = 0; vez < 5 && botoes().length && !teste.erro; vez++) teste.clicar(botoes()[0]);
      if (teste.erro) return erro(traduzir(teste.erro));
      if (itens().length || contador() !== '0') return quase('Devolvendo tudo, a lista tinha que ficar vazia e o contador em 0.');

      return ok(`O tesouro está arrumado! Agora devolva tudo lá na cena: ${modo === 'web' ? 'clique' : 'toque'} em cada Devolver.`, {
        esperarInteracao: true,
      });
    } finally {
      teste.desmontar();
    }
  },
};
