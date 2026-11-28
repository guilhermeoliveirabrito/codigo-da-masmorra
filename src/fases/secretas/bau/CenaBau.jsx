import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Brilhos, Cena, Personagem, Tela, posicao } from '../../../components/Cenario';
import { ContextoDaCena } from '../../../motor/contextoDaCena';
import { MOEDA } from '../../../pixel/desenhos';
import { NoFundo } from '../../../pixel/Sprite';
import { tocar } from '../../../som';

// moedas esquecidas pelo chão da sala do tesouro
const MOEDAS_NO_CHAO = [
  [30, 88],
  [38, 92],
  [44, 86],
  [140, 90],
  [148, 86],
  [156, 93],
  [100, 96],
];

// pra onde cada moeda pula quando o baú abre
const PULOS = [-30, -18, -6, 6, 18, 30, -24, 24];

export function CenaBau({ Componente, modo, liberada, primeiraVez, aoVencer }) {
  const [aberto, setAberto] = useState(false);

  const aoVencerRef = useRef(aoVencer);
  useEffect(() => {
    aoVencerRef.current = aoVencer;
  });

  // o <Bau> do jogador avisa aqui quando abre e fecha
  const avisar = useCallback((tipo, valor) => {
    if (tipo === 'bau') setAberto(valor);
  }, []);
  const contexto = useMemo(() => ({ avisar }), [avisar]);

  useEffect(() => {
    if (!aberto) return;
    tocar('moeda');
    if (!liberada) return;
    tocar('fanfarra');
    const fim = setTimeout(() => aoVencerRef.current(), 2600);
    return () => clearTimeout(fim);
  }, [aberto, liberada]);

  let falaDaLia = null;
  let falaDoTom = null;
  if (aberto && liberada) {
    falaDaLia = 'Olha quanta moeda!';
    falaDoTom = 'Divide comigo?';
  } else if (aberto) falaDaLia = 'Abriu! Mas tem um aviso aí embaixo.';
  else if (liberada) falaDaLia = modo === 'web' ? 'Clica nas rodas até 3, 1, 4!' : 'Toca nas rodas até 3, 1, 4!';

  return (
    <ContextoDaCena.Provider value={contexto}>
      <Cena
        modo={modo}
        className={aberto && liberada ? 'cena--tremer' : ''}
        fundo={MOEDAS_NO_CHAO.map(([x, y]) => (
          <NoFundo key={`${x}-${y}`} desenho={MOEDA} x={x} y={y} />
        ))}
      >
        <Tela modo={modo} vazio="cadeado vazio" className="bau__tela" style={posicao(50, 12, 92, 66)}>
          {Componente && <Componente />}
        </Tela>

        {aberto && liberada && (
          <>
            <Brilhos x={96} y={58} />
            <div className="bau__chuva" style={posicao(96, 62)} aria-hidden="true">
              {PULOS.map((dx, i) => (
                <span key={i} style={{ '--dx': `${dx * 0.5}cqw`, animationDelay: `${i * 60}ms` }} />
              ))}
            </div>
          </>
        )}

        <Personagem quem="lia" x={24} y={76} lado="esquerda" fala={falaDaLia} entrada={primeiraVez ? 'esquerda' : undefined} viajante />
        <Personagem quem="tom" x={166} y={76} lado="direita" fala={falaDoTom} entrada={primeiraVez ? 'direita' : undefined} viajante />
      </Cena>
    </ContextoDaCena.Provider>
  );
}
