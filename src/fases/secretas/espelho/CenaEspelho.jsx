import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Brilhos, Cena, Personagem, Tela, posicao } from '../../../components/Cenario';
import { Porta } from '../../../components/Porta';
import { ContextoDaCena } from '../../../motor/contextoDaCena';
import { tocar } from '../../../som';

// a palavra que abre a porta, do jeito que o espelho mostra
const SENHA = 'abra';
const limpar = (texto) => texto.trim().toLowerCase();

// moldura dourada em volta do espelho, desenhada na parede
function Moldura() {
  return (
    <g>
      <rect x={52} y={6} width={88} height={72} fill="#181425" />
      <rect x={53} y={7} width={86} height={70} fill="#feae34" />
      <rect x={53} y={7} width={86} height={1} fill="#fee761" />
      <rect x={55} y={9} width={82} height={66} fill="#45283c" />
      <rect x={55} y={9} width={82} height={2} fill="#68386c" />
    </g>
  );
}

export function CenaEspelho({ Componente, modo, liberada, primeiraVez, aoVencer }) {
  const [reflexo, setReflexo] = useState('');
  const abriu = limpar(reflexo) === SENHA;

  const aoVencerRef = useRef(aoVencer);
  useEffect(() => {
    aoVencerRef.current = aoVencer;
  });

  // o <Reflexo> do jogador avisa aqui o que o espelho está mostrando
  const avisar = useCallback((tipo, valor) => {
    if (tipo === 'reflexo') setReflexo(valor);
  }, []);
  const contexto = useMemo(() => ({ avisar }), [avisar]);

  useEffect(() => {
    if (!abriu || !liberada) return;
    tocar('porta');
    const fim = setTimeout(() => aoVencerRef.current(), 2600);
    return () => clearTimeout(fim);
  }, [abriu, liberada]);

  let fala = null;
  if (abriu) fala = liberada ? 'Abriu! Olha a porta!' : 'O espelho disse ABRA! Mas tem um aviso aí embaixo.';
  else if (limpar(reflexo) === 'arba') fala = 'Ele disse ARBA... Acho que é pra escrever ao contrário.';
  else if (reflexo.trim()) fala = `"${reflexo.trim().slice(0, 14).toUpperCase()}"? Ainda não é ABRA.`;
  else if (liberada) fala = 'Escreve alguma coisa no campo!';

  return (
    <ContextoDaCena.Provider value={contexto}>
      <Cena
        modo={modo}
        className={abriu && liberada ? 'espelho--abriu cena--tremer' : ''}
        fundo={
          <>
            <Moldura />
            <Porta x={156} y={36} largura={18} altura={44} aberta={abriu && liberada} />
          </>
        }
      >
        <Tela modo={modo} vazio="espelho sem vidro" className="espelho__tela" style={posicao(56, 10, 80, 64)}>
          {Componente && <Componente />}
        </Tela>

        {abriu && liberada && <Brilhos x={96} y={30} />}

        <Personagem quem="tom" x={20} y={76} lado="esquerda" fala={fala} entrada={primeiraVez ? 'esquerda' : undefined} viajante />
        <Personagem
          quem="lia"
          x={38}
          y={76}
          lado="esquerda"
          entrada={primeiraVez ? 'esquerda' : undefined}
          atrasoDaEntrada={0.3}
          viajante
        />
      </Cena>
    </ContextoDaCena.Provider>
  );
}
