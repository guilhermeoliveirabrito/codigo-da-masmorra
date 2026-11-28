import { acharPecas, acharTextoSolto, desenharEscondido, erro, mensagemTextoSolto, ok, quase } from '../../../motor/testar';
import { ESPELHO } from '../../../pixel/desenhos';
import { CenaEspelho } from './CenaEspelho';

const EXPLICACAO_DO_REVERSO = `// Pra virar um texto de trás pra frente:
//   'gato'.split('')   vira ['g', 'a', 't', 'o']
//   .reverse()         vira ['o', 't', 'a', 'g']
//   .join('')          vira 'otag'`;

export const salaEspelho = {
  id: 'espelho',
  secreta: true,
  titulo: 'O espelho',
  conceito: 'campo de texto',
  elenco: ['tom', 'lia'],
  componente: 'Espelho',
  arquivo: 'Espelho.jsx',
  Cena: CenaEspelho,
  icone: ESPELHO,
  conquista: 'espelho',
  pista: 'Rabisco na parede: "nem toda peça da masmorra está no livro". Será que alguém deixou outro rabisco no código de alguma sala?',
  premio: 'Atrás do espelho tinha um baú esquecido: as moedas são de vocês.',

  falas: [
    { quem: 'tom', texto: 'A Passagem dava aqui! Uma sala com um espelho velho, que repete tudo de trás pra frente.' },
    { quem: 'lia', texto: 'Na moldura está escrito: "quem me fizer dizer ABRA passa". Mas ele precisa de um lugar pra gente escrever.' },
  ],
  objetivo: {
    web: 'Faça um `<input>` guardar o que for digitado num estado e mostre esse texto de trás pra frente no `<Reflexo>`.',
    mobile: 'Faça um `<TextInput>` guardar o que for digitado num estado e mostre esse texto de trás pra frente no `<Reflexo>`.',
  },

  codigoInicial: {
    web: `import { useState } from 'react';
import { Reflexo } from 'masmorra';

// O <Reflexo texto="oi" /> é o vidro do espelho: mostra o texto que receber.
// Este espelho repete tudo de trás pra frente.
//
// Campo de texto do HTML:
//   <input value={texto} onChange={(evento) => setTexto(evento.target.value)} />
// O value diz o que aparece no campo; o onChange avisa a cada letra digitada,
// e o texto novo vem em evento.target.value.
//
${EXPLICACAO_DO_REVERSO}

export function Espelho() {
  const texto = '';

  return (
    <div>
      <Reflexo texto={texto} />
    </div>
  );
}
`,
    mobile: `import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Reflexo } from 'masmorra';

// O <Reflexo texto="oi" /> é o vidro do espelho: mostra o texto que receber.
// Este espelho repete tudo de trás pra frente.
//
// Campo de texto do React Native:
//   <TextInput value={texto} onChangeText={setTexto} />
// O value diz o que aparece no campo; o onChangeText avisa a cada letra
// digitada, e já entrega o texto novo pronto.
//
${EXPLICACAO_DO_REVERSO}

export function Espelho() {
  const texto = '';

  return (
    <View>
      <Reflexo texto={texto} />
    </View>
  );
}
`,
  },

  passos: {
    web: [
      "Troque a `const texto` por um estado que começa vazio: `const [texto, setTexto] = useState('');`.",
      'Coloque um `<input>` embaixo do reflexo, com `value={texto}` e um `onChange` que guarda o `evento.target.value`.',
      "Passe o texto virado pro reflexo: `texto.split('').reverse().join('')`.",
      'Aperte **Rodar** e escreva no campo, lá na cena.',
    ],
    mobile: [
      "Troque a `const texto` por um estado que começa vazio: `const [texto, setTexto] = useState('');`.",
      'Coloque um `<TextInput>` embaixo do reflexo, com `value={texto}` e `onChangeText={setTexto}`.',
      "Passe o texto virado pro reflexo: `texto.split('').reverse().join('')`.",
      'Aperte **Rodar** e escreva no campo, lá na cena.',
    ],
  },

  dicas: [
    "O texto digitado precisa de memória: `const [texto, setTexto] = useState('');`.",
    {
      web: 'O campo: `<input value={texto} onChange={(evento) => setTexto(evento.target.value)} />`.',
      mobile: 'O campo: `<TextInput value={texto} onChangeText={setTexto} />`. Lembre de importar o `TextInput` do `react-native` (ele já está no import).',
    },
    "O reflexo recebe o texto virado: `<Reflexo texto={texto.split('').reverse().join('')} />`. E na cena, pense no que escrever pro espelho dizer ABRA.",
  ],

  solucao: {
    web: `import { useState } from 'react';
import { Reflexo } from 'masmorra';

export function Espelho() {
  const [texto, setTexto] = useState('');

  return (
    <div>
      <Reflexo texto={texto.split('').reverse().join('')} />
      <input value={texto} onChange={(evento) => setTexto(evento.target.value)} />
    </div>
  );
}`,
    mobile: `import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Reflexo } from 'masmorra';

export function Espelho() {
  const [texto, setTexto] = useState('');

  return (
    <View>
      <Reflexo texto={texto.split('').reverse().join('')} />
      <TextInput value={texto} onChangeText={setTexto} />
    </View>
  );
}`,
  },

  aprendeu: {
    web: "Um campo controlado guarda o que foi digitado num estado: o `value` mostra o estado, e o `onChange` troca o estado a cada letra, com o `evento.target.value`. E dá pra transformar o texto antes de mostrar, como virar de trás pra frente com `split('')`, `reverse()` e `join('')`.",
    mobile:
      "Um campo controlado guarda o que foi digitado num estado: o `value` mostra o estado, e o `onChangeText` troca o estado a cada letra, já com o texto pronto. E dá pra transformar o texto antes de mostrar, como virar de trás pra frente com `split('')`, `reverse()` e `join('')`.",
  },

  verificar({ Componente, modo, traduzir, codigo }) {
    const teste = desenharEscondido(<Componente />);
    const campo = () => teste.container.querySelector(modo === 'web' ? 'input, textarea' : '[data-rn="TextInput"]');
    const reflexo = () => acharPecas(teste.container, 'reflexo')[0];
    const refletido = () => reflexo()?.dataset.texto ?? '';
    const evento = modo === 'web' ? '`onChange`' : '`onChangeText`';

    try {
      if (teste.erro) return erro(traduzir(teste.erro));

      if (modo === 'mobile') {
        const solto = acharTextoSolto(teste.container);
        if (solto) return quase(mensagemTextoSolto(solto));
      }

      if (!reflexo()) return quase('O espelho sumiu. O componente precisa mostrar o `<Reflexo texto={...} />`.');
      if (!campo()) {
        return quase(
          modo === 'web'
            ? 'Falta um lugar pra escrever: `<input value={texto} onChange={...} />`, embaixo do reflexo.'
            : 'Falta um lugar pra escrever: `<TextInput value={texto} onChangeText={...} />`, embaixo do reflexo.'
        );
      }
      if (refletido()) return quase(`O espelho já começou dizendo "${refletido()}". Ele começa vazio: \`useState('')\`.`);

      // evento trocado entre os modos: avisa antes de digitar, que aí nem dá erro estranho
      if (modo === 'web' && /onChangeText/.test(codigo)) {
        return quase('O `onChangeText` é do React Native. No `<input>` do navegador quem avisa é o `onChange`, e o texto vem em `evento.target.value`.');
      }
      if (modo === 'mobile' && /\bonChange\s*=/.test(codigo) && !/onChangeText/.test(codigo)) {
        return quase('No `<TextInput>`, use o `onChangeText`: ele entrega o texto pronto. O `onChange` entrega um evento do celular, que não tem o `target.value` do navegador.');
      }

      teste.digitar(campo(), 'gato');
      if (teste.erro) return erro(traduzir(teste.erro));
      const visto = refletido();

      if (!visto) {
        if (!/useState\s*\(/.test(codigo)) {
          return quase("Escrever no campo não mudou o espelho. Uma variável comum não avisa o React: o texto precisa de estado, `const [texto, setTexto] = useState('');`.");
        }
        if (campo().value !== 'gato') {
          return quase(`O campo não deixou escrever: com \`value={texto}\`, ele só muda quando o estado muda. Falta o ${evento} chamando o \`setTexto\`.`);
        }
        return quase(`Escrever no campo não chegou no espelho. Confira se o ${evento} chama o \`setTexto\` e se o \`<Reflexo>\` recebe o texto.`);
      }
      if (visto === 'gato') {
        return quase("O espelho repetiu \"gato\" do jeito que foi escrito. Ele mostra tudo de trás pra frente: `texto.split('').reverse().join('')`.");
      }
      if (visto === 'o,t,a,g') {
        return quase("O reflexo saiu \"o,t,a,g\", com vírgulas: o `reverse()` devolve uma lista de letras. Junte de volta num texto com `.join('')`.");
      }
      if (visto !== 'otag') {
        return quase(`Escrevendo "gato", o espelho mostrou "${visto}". O certo era "otag": as mesmas letras, de trás pra frente.`);
      }

      teste.digitar(campo(), 'roma');
      if (teste.erro) return erro(traduzir(teste.erro));
      if (refletido() !== 'amor') {
        return quase(`Escrevendo "roma", o espelho mostrou "${refletido()}" em vez de "amor". O reflexo tem que acompanhar o que está escrito agora.`);
      }
      if (campo().value !== 'roma') {
        return quase('O espelho funciona, mas o campo mostra outra coisa além do que foi digitado. O `value` do campo é o próprio `texto`.');
      }

      return ok('O espelho funciona! Agora escreva no campo, lá na cena, o que faz o espelho dizer ABRA.', { esperarInteracao: true });
    } finally {
      teste.desmontar();
    }
  },
};
