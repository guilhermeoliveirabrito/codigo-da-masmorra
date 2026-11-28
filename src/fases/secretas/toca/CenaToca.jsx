import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Brilhos, Cena, Personagem, Tela, posicao } from '../../../components/Cenario';
import { ContextoDaCena } from '../../../motor/contextoDaCena';
import { BARRIL, BUGADINHO, BUGADO, BUGADO_BRAVO, MOEDA } from '../../../pixel/desenhos';
import { NoFundo, Sprite } from '../../../pixel/Sprite';
import { tocar } from '../../../som';

// quem agradece cada item devolvido
const DONOS = {
  coroa: { quem: 'lia', fala: 'Minha coroa!' },
  oculos: { quem: 'tom', fala: 'Meus óculos! Agora sim eu enxergo.' },
  chapeu: { quem: 'tom', fala: 'Esse chapéu é do Guarda. A gente leva pra ele.' },
};

const RECLAMACOES = ['Ei! Isso é meu!', 'Devolve!', 'Nãaao, meu tesouro!'];

// o monte de moedas do Bugado
const MONTE = [
  [150, 92],
  [158, 94],
  [166, 92],
  [154, 88],
  [162, 88],
  [158, 84],
];

export function CenaToca({ Componente, modo, liberada, primeiraVez, aoVencer }) {
  // itens na tela agora (id do <Item> -> nome) e quantos já teve de uma vez
  const [itens, setItens] = useState(() => new Map());
  const [maximo, setMaximo] = useState(0);
  const [devolvido, setDevolvido] = useState(null);

  // item que sumiu espera um instante antes de contar como devolvido: no StrictMode
  // o React desmonta e monta de novo na hora, e aí não foi devolução nenhuma
  const sumindoRef = useRef(new Map());
  useEffect(() => {
    const sumindo = sumindoRef.current;
    return () => sumindo.forEach(clearTimeout);
  }, []);

  const aoVencerRef = useRef(aoVencer);
  useEffect(() => {
    aoVencerRef.current = aoVencer;
  });

  const avisar = useCallback((tipo, valor) => {
    if (tipo !== 'item') return;
    const sumindo = sumindoRef.current;
    if (valor.presente && sumindo.has(valor.id)) {
      clearTimeout(sumindo.get(valor.id));
      sumindo.delete(valor.id);
    }
    setItens((antes) => {
      const depois = new Map(antes);
      if (valor.presente) depois.set(valor.id, valor.nome);
      else depois.delete(valor.id);
      return depois;
    });
    if (!valor.presente) {
      sumindo.set(
        valor.id,
        setTimeout(() => {
          sumindo.delete(valor.id);
          setDevolvido({ nome: valor.nome, vez: Date.now() });
        }, 0)
      );
    }
  }, []);
  const contexto = useMemo(() => ({ avisar }), [avisar]);

  useEffect(() => {
    setMaximo((antes) => Math.max(antes, itens.size));
  }, [itens]);

  const acabou = liberada && maximo > 0 && itens.size === 0;

  useEffect(() => {
    if (!devolvido || acabou) return;
    tocar('moeda');
  }, [devolvido, acabou]);

  useEffect(() => {
    if (!acabou) return;
    tocar('fanfarra');
    const fim = setTimeout(() => aoVencerRef.current(), 3000);
    return () => clearTimeout(fim);
  }, [acabou]);

  const dono = devolvido ? DONOS[devolvido.nome] : null;
  let falaDoBugado = 'Ninguém mexe no meu tesouro!';
  if (acabou) falaDoBugado = 'Tá bom, tá bom... Leva o Bugadinho também. Ele não aguenta mais ver bug.';
  else if (devolvido) falaDoBugado = RECLAMACOES[devolvido.vez % RECLAMACOES.length];
  else if (liberada) falaDoBugado = 'Duvido vocês devolverem!';

  return (
    <ContextoDaCena.Provider value={contexto}>
      <Cena
        modo={modo}
        tochas={[12, 128]}
        fundo={
          <>
            {MONTE.map(([x, y]) => (
              <NoFundo key={`${x}-${y}`} desenho={MOEDA} x={x} y={y} />
            ))}
            <NoFundo desenho={BARRIL} x={176} y={62} />
          </>
        }
      >
        <Tela modo={modo} vazio="tesouro bagunçado" className="toca__tela" style={posicao(34, 6, 84, 72)}>
          {Componente && <Componente />}
        </Tela>

        <div className="bugado toca__bugado" style={{ ...posicao(156, 60, 16, 21), '--meio': '4.17cqw' }}>
          <Sprite
            key={`goblin-${devolvido?.vez ?? 0}`}
            desenho={devolvido && !acabou ? BUGADO_BRAVO : BUGADO}
            titulo="Bugado, o goblin"
            className="bugado__sprite"
          />
          <span key={`fala-${devolvido?.vez ?? 0}-${acabou}`} className="balao balao--direita">
            {falaDoBugado}
          </span>
        </div>

        {acabou && (
          <>
            <Brilhos x={136} y={84} />
            <Sprite desenho={BUGADINHO} className="toca__bugadinho" style={posicao(136, 86, 10, 10)} titulo="Bugadinho" />
          </>
        )}

        <Personagem
          quem="lia"
          x={8}
          y={76}
          lado="esquerda"
          fala={dono?.quem === 'lia' && !acabou ? dono.fala : null}
          entrada={primeiraVez ? 'esquerda' : undefined}
          viajante
        />
        <Personagem
          quem="tom"
          x={26}
          y={76}
          lado="esquerda"
          fala={dono?.quem === 'tom' && !acabou ? dono.fala : acabou ? 'Um goblin do bem? Essa é nova.' : null}
          entrada={primeiraVez ? 'esquerda' : undefined}
          atrasoDaEntrada={0.3}
          viajante
        />
      </Cena>
    </ContextoDaCena.Provider>
  );
}
