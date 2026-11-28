import { acharPecas, acharTextoSolto, desenharEscondido, erro, mensagemTextoSolto, ok, quase } from '../../../motor/testar';
import { BAU_FECHADO } from '../../../pixel/desenhos';
import { SEGREDOS_PRO_BAU } from '../../../secretas';
import { CenaBau } from './CenaBau';

export const salaBau = {
  id: 'bau',
  secreta: true,
  titulo: 'O baú do tesouro',
  conceito: 'estado com lista',
  elenco: ['lia', 'tom'],
  componente: 'Cadeado',
  arquivo: 'Cadeado.jsx',
  Cena: CenaBau,
  icone: BAU_FECHADO,
  conquista: 'tesouro',
  pista: `Do outro lado desta parede tem um baú. Dizem que ele só aparece pra quem achar ${SEGREDOS_PRO_BAU} segredos escondidos nas salas.`,
  premio: 'O baú estava cheio: as moedas já foram pro seu bolso.',

  falas: [
    { quem: 'lia', texto: 'Uma sala secreta! E um baú enorme, trancado com um cadeado de três rodas.' },
    { quem: 'tom', texto: 'Achei um bilhete no chão: "3, 1, 4". Só pode ser o segredo do cadeado.' },
  ],
  objetivo: {
    web: 'Faça cada `<Roda>` girar quando for clicada (do 9 ela volta pro 0) e abra o `<Bau>` quando as rodas mostrarem 3, 1 e 4.',
    mobile: 'Faça cada `<Roda>` girar quando for tocada (do 9 ela volta pro 0) e abra o `<Bau>` quando as rodas mostrarem 3, 1 e 4.',
  },

  codigoInicial: {
    web: `import { useState } from 'react';
import { Bau, Roda } from 'masmorra';

// O cadeado do baú tem três rodas, cada uma de 0 a 9:
//   <Roda numero={3} aoGirar={...} />  mostra uma roda no 3 e avisa quando alguém gira
//   <Bau aberto={true} />              mostra o baú aberto
// Cada giro soma 1 na roda, e do 9 ela volta pro 0.
// O baú só abre quando as rodas mostram 3, 1 e 4.

export function Cadeado() {
  const rodas = [0, 0, 0];

  return (
    <div>
      {rodas.map((numero, i) => (
        <Roda key={i} numero={numero} />
      ))}
      <Bau aberto={false} />
    </div>
  );
}
`,
    mobile: `import { useState } from 'react';
import { View } from 'react-native';
import { Bau, Roda } from 'masmorra';

// O cadeado do baú tem três rodas, cada uma de 0 a 9:
//   <Roda numero={3} aoGirar={...} />  mostra uma roda no 3 e avisa quando alguém gira
//   <Bau aberto={true} />              mostra o baú aberto
// Cada giro soma 1 na roda, e do 9 ela volta pro 0.
// O baú só abre quando as rodas mostram 3, 1 e 4.

export function Cadeado() {
  const rodas = [0, 0, 0];

  return (
    <View>
      <View style={{ flexDirection: 'row' }}>
        {rodas.map((numero, i) => (
          <Roda key={i} numero={numero} />
        ))}
      </View>
      <Bau aberto={false} />
    </View>
  );
}
`,
  },

  passos: [
    'Troque a `const rodas` por um estado que guarda a lista inteira: `useState([0, 0, 0])`.',
    'Crie uma função `girar(qual)` que monta uma lista nova com o `map`, somando 1 só na roda daquela posição, e entrega pro `setRodas`.',
    'Passe `aoGirar={() => girar(i)}` pra cada `<Roda>`. Do 9, a roda volta pro 0.',
    'Deixe o `<Bau>` aberto quando as rodas mostrarem 3, 1 e 4, e aperte **Rodar**.',
  ],

  dicas: [
    'As três rodas cabem num estado só, numa lista: `const [rodas, setRodas] = useState([0, 0, 0]);`.',
    'Pra girar a roda `qual`, crie uma lista nova mudando só aquela posição: `rodas.map((numero, i) => (i === qual ? numero + 1 : numero))`. Entregue a lista nova pro `setRodas` e passe a função pra roda: `aoGirar={() => girar(i)}`.',
    "Do 9 pro 0: `(numero + 1) % 10`, que é o resto da divisão por 10. E o baú é só uma conta: `<Bau aberto={rodas.join('') === '314'} />`.",
  ],

  solucao: {
    web: `import { useState } from 'react';
import { Bau, Roda } from 'masmorra';

export function Cadeado() {
  const [rodas, setRodas] = useState([0, 0, 0]);

  function girar(qual) {
    setRodas(rodas.map((numero, i) => (i === qual ? (numero + 1) % 10 : numero)));
  }

  return (
    <div>
      {rodas.map((numero, i) => (
        <Roda key={i} numero={numero} aoGirar={() => girar(i)} />
      ))}
      <Bau aberto={rodas.join('') === '314'} />
    </div>
  );
}`,
    mobile: `import { useState } from 'react';
import { View } from 'react-native';
import { Bau, Roda } from 'masmorra';

export function Cadeado() {
  const [rodas, setRodas] = useState([0, 0, 0]);

  function girar(qual) {
    setRodas(rodas.map((numero, i) => (i === qual ? (numero + 1) % 10 : numero)));
  }

  return (
    <View>
      <View style={{ flexDirection: 'row' }}>
        {rodas.map((numero, i) => (
          <Roda key={i} numero={numero} aoGirar={() => girar(i)} />
        ))}
      </View>
      <Bau aberto={rodas.join('') === '314'} />
    </View>
  );
}`,
  },

  aprendeu:
    'Um estado pode guardar uma lista inteira. Pra mudar um item, monte uma lista nova com o `map` e entregue pro set, sem mexer na antiga. E o que dá pra calcular a partir do estado, como o baú aberto, não precisa de um estado só dele: é uma conta feita a cada desenho.',

  verificar({ Componente, modo, traduzir, avisos, codigo }) {
    const teste = desenharEscondido(<Componente />);
    const rodas = () => acharPecas(teste.container, 'roda');
    const numeros = () => rodas().map((roda) => roda.dataset.numero);
    const mostrando = () => numeros().join(', ');
    const bau = () => acharPecas(teste.container, 'bau')[0];
    const aberto = () => bau()?.dataset.aberto === 'true';
    const girar = (qual, vezes = 1) => {
      for (let n = 0; n < vezes && !teste.erro; n++) {
        const roda = rodas()[qual];
        if (roda) teste.clicar(roda);
      }
    };
    const clicar = modo === 'web' ? 'Clicar' : 'Tocar';

    try {
      if (teste.erro) return erro(traduzir(teste.erro));

      if (modo === 'mobile') {
        const solto = acharTextoSolto(teste.container);
        if (solto) return quase(mensagemTextoSolto(solto));
      }

      if (!rodas().length) return quase('Não achei nenhuma `<Roda>`. O cadeado precisa de três, uma pra cada número do segredo.');
      if (rodas().length !== 3) {
        return quase(`O cadeado ficou com ${rodas().length} rodas, mas o segredo tem três números: 3, 1 e 4.`);
      }
      if (mostrando() !== '0, 0, 0') {
        return quase(`As rodas começaram em ${mostrando()}, mas o cadeado começa zerado: \`useState([0, 0, 0])\`.`);
      }
      if (!bau()) return quase('Cadê o baú? Mostre o `<Bau aberto={...} />` junto das rodas.');
      if (aberto()) return quase('O baú já começou aberto! Ele só pode abrir quando as rodas mostrarem 3, 1 e 4.');

      girar(0);
      if (teste.erro) return erro(traduzir(teste.erro));
      if (mostrando() === '0, 0, 0') {
        const avisoDoEvento = [...avisos].find((aviso) => aviso.includes('evento'));
        if (avisoDoEvento) return quase(avisoDoEvento);
        if (!/useState\s*\(/.test(codigo)) {
          return quase('A roda não girou. Uma variável comum não avisa o React; as rodas precisam de estado: `const [rodas, setRodas] = useState([0, 0, 0]);`.');
        }
        return quase(
          `${clicar} na roda não girou nada. A \`<Roda>\` avisa pelo \`aoGirar\`: passe uma função que muda o estado, tipo \`aoGirar={() => girar(i)}\`.`
        );
      }
      if (mostrando() === '1, 1, 1') {
        return quase('Girar uma roda girou as três juntas. Cada roda é uma posição da lista: mude só a da roda que girou.');
      }
      if (mostrando() !== '1, 0, 0') {
        return quase(`Girando a primeira roda uma vez, o cadeado ficou em ${mostrando()}. O certo era 1, 0, 0: soma 1 só na roda que girou.`);
      }

      girar(0, 2);
      girar(1, 1);
      girar(2, 3);
      if (teste.erro) return erro(traduzir(teste.erro));
      if (mostrando() !== '3, 1, 3') {
        return quase(`Girando as rodas, o cadeado foi parar em ${mostrando()}, e devia estar em 3, 1, 3. Confira se cada giro soma 1 só na roda certa.`);
      }
      if (aberto()) return quase('O baú abriu antes da hora, com as rodas em 3, 1 e 3. Ele só abre com 3, 1 e 4.');

      girar(2);
      if (teste.erro) return erro(traduzir(teste.erro));
      if (!aberto()) {
        return quase(
          "As rodas mostram 3, 1 e 4, mas o baú continuou fechado. O `aberto` do `<Bau>` precisa dar `true` quando a combinação bater. Lista não se compara com `===` (duas listas nunca são a mesma), então compare os números, tipo `rodas.join('') === '314'`."
        );
      }

      // seis giros levam a última roda do 4 pro 10: tem que voltar pro 0
      girar(2, 6);
      if (teste.erro) return erro(traduzir(teste.erro));
      const ultima = numeros()[2];
      if (ultima !== '0') {
        return quase(
          `A roda passou do 9 e foi pro ${ultima}, mas ela só tem de 0 a 9. Do 9 ela volta pro 0: \`(numero + 1) % 10\` ou \`numero === 9 ? 0 : numero + 1\`.`
        );
      }
      if (aberto()) {
        return quase('As rodas saíram do 3, 1, 4, mas o baú continuou aberto. Calcule o `aberto` direto das rodas, a cada desenho, em vez de guardar num estado separado.');
      }

      return ok('O cadeado funciona! Agora gire as rodas lá na cena até 3, 1, 4 pra abrir o baú.', { esperarInteracao: true });
    } finally {
      teste.desmontar();
    }
  },
};
