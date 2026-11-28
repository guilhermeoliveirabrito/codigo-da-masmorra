import { useContext, useEffect, useId } from 'react';
import { BAU, BAU_FECHADO, CHAVE, PASSAGEM, PEDRA, TOCHA, TOCHA_APAGADA } from '../pixel/desenhos';
import { ACESSORIOS } from '../pixel/acessorios';
import { Icone, Sprite } from '../pixel/Sprite';
import { abrirSala } from '../secretas';
import { ContextoDaCena } from './contextoDaCena';

// Peças que o jogador importa com: import { Chama } from 'masmorra';
// Funcionam igual nos modos Web e Mobile.

export function Chama({ acesa = false }) {
  const { avisar } = useContext(ContextoDaCena);
  const ligada = Boolean(acesa);

  useEffect(() => {
    avisar('chama', ligada);
  }, [avisar, ligada]);

  return (
    <Sprite
      desenho={ligada ? TOCHA : TOCHA_APAGADA}
      className="masmorra masmorra--chama"
      data-masmorra="chama"
      data-acesa={String(ligada)}
    />
  );
}

export function Chave() {
  return <Sprite desenho={CHAVE} className="masmorra masmorra--chave" data-masmorra="chave" />;
}

export function Pedra() {
  return <Sprite desenho={PEDRA} className="masmorra masmorra--pedra" data-masmorra="pedra" />;
}

const MADEIRAS = {
  carvalho: ['#b86f50', '#733e39', '#e4a672'],
  pinho: ['#e4a672', '#b86f50', '#ead4aa'],
  cedro: ['#be4a2f', '#733e39', '#d77643'],
  ebano: ['#3e2731', '#181425', '#733e39'],
};

export function Tabua({ madeira = 'carvalho' }) {
  const [cor, sombra, luz] = MADEIRAS[madeira] ?? ['#8b9bb4', '#5a6988', '#c0cbdc'];
  return (
    <svg
      className="sprite masmorra masmorra--tabua"
      data-masmorra="tabua"
      data-madeira={madeira}
      viewBox="0 0 16 6"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect width="16" height="6" fill="#181425" />
      <rect x="1" y="1" width="14" height="4" fill={cor} />
      <rect x="1" y="1" width="14" height="1" fill={luz} />
      <rect x="3" y="3" width="4" height="1" fill={sombra} />
      <rect x="9" y="2" width="3" height="1" fill={sombra} />
      <rect x="2" y="2" width="1" height="1" fill="#8b9bb4" />
      <rect x="13" y="3" width="1" height="1" fill="#8b9bb4" />
    </svg>
  );
}

// Arco do portão: largura da abertura em cada linha (semicírculo de raio 9)
const LINHAS_DO_PORTAO = Array.from({ length: 30 }, (_, y) => {
  const raio = 9;
  const largura = y < raio ? Math.round(2 * Math.sqrt(raio * raio - (raio - y - 0.5) ** 2)) : 18;
  return { y, largura: largura - (largura % 2) };
});

function Portao({ aberta }) {
  return (
    <svg
      className="sprite masmorra masmorra--portao"
      data-masmorra={aberta ? 'porta-aberta' : 'porta-fechada'}
      viewBox="0 0 24 30"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {LINHAS_DO_PORTAO.map(({ y, largura }) => {
        const inicio = 12 - largura / 2;
        return (
          <g key={y}>
            <rect x={inicio - 3} y={y} width={largura + 6} height={1} fill="#5a6988" />
            <rect x={inicio - 3} y={y} width={1} height={1} fill="#8b9bb4" />
            <rect x={inicio + largura + 2} y={y} width={1} height={1} fill="#262b44" />
            {aberta ? (
              <>
                <rect x={inicio} y={y} width={largura} height={1} fill="#f77622" />
                <rect x={inicio + 2} y={y} width={Math.max(largura - 4, 0)} height={1} fill="#feae34" />
                <rect x={inicio + 5} y={y} width={Math.max(largura - 10, 0)} height={1} fill="#fee761" />
              </>
            ) : (
              <rect x={inicio} y={y} width={largura} height={1} fill="#181425" />
            )}
          </g>
        );
      })}
      {[5, 9, 13, 17].map((x) => (
        <g key={x}>
          <rect x={x} y={aberta ? 0 : 2} width={1} height={aberta ? 4 : 27} fill="#8b9bb4" />
          <rect x={x + 1} y={aberta ? 0 : 2} width={1} height={aberta ? 4 : 27} fill="#3a4466" />
          <rect x={x} y={aberta ? 4 : 29} width={2} height={1} fill="#c0cbdc" />
        </g>
      ))}
      {!aberta &&
        [12, 22].map((y) => (
          <g key={y}>
            <rect x={4} y={y} width={16} height={1} fill="#8b9bb4" />
            <rect x={4} y={y + 1} width={16} height={1} fill="#3a4466" />
          </g>
        ))}
    </svg>
  );
}

export function PortaAberta() {
  return <Portao aberta />;
}

export function PortaFechada() {
  return <Portao aberta={false} />;
}

// Sala secreta do baú. Os números da roda são desenhados em pixel, e não com texto:
// assim no modo Mobile eles não contam como texto solto fora de um <Text>.
const DIGITOS = {
  0: ['xxx', 'x.x', 'x.x', 'x.x', 'xxx'],
  1: ['.x.', 'xx.', '.x.', '.x.', 'xxx'],
  2: ['xxx', '..x', 'xxx', 'x..', 'xxx'],
  3: ['xxx', '..x', 'xxx', '..x', 'xxx'],
  4: ['x.x', 'x.x', 'xxx', '..x', '..x'],
  5: ['xxx', 'x..', 'xxx', '..x', 'xxx'],
  6: ['xxx', 'x..', 'xxx', 'x.x', 'xxx'],
  7: ['xxx', '..x', '..x', '..x', '..x'],
  8: ['xxx', 'x.x', 'xxx', 'x.x', 'xxx'],
  9: ['xxx', 'x.x', 'xxx', '..x', 'xxx'],
  '-': ['...', '...', 'xxx', '...', '...'],
  '?': ['xxx', '..x', '.x.', '...', '.x.'],
};

// numero fora de 0 a 9 aparece do jeito que veio (10, -1), pra dar pra ver o bug
export function Roda({ numero = 0, aoGirar }) {
  const texto = String(numero);
  const largura = texto.length * 4 + 5;
  return (
    <button
      type="button"
      className="masmorra masmorra--roda"
      data-masmorra="roda"
      data-numero={texto}
      onClick={typeof aoGirar === 'function' ? aoGirar : undefined}
      aria-label={`Roda no ${texto}`}
    >
      <svg viewBox={`0 0 ${largura} 13`} shapeRendering="crispEdges" aria-hidden="true">
        <rect width={largura} height={13} fill="#181425" />
        <rect x={1} y={1} width={largura - 2} height={11} fill="#733e39" />
        <rect x={1} y={1} width={largura - 2} height={1} fill="#e4a672" />
        <rect x={2} y={3} width={largura - 4} height={7} fill="#3e2731" />
        <rect x={2} y={11} width={largura - 4} height={1} fill="#b86f50" />
        {[...texto].flatMap((letra, i) =>
          (DIGITOS[letra] ?? DIGITOS['?']).flatMap((linha, y) =>
            [...linha].map((pixel, x) =>
              pixel === 'x' ? <rect key={`${i}-${x}-${y}`} x={3 + i * 4 + x} y={4 + y} width={1} height={1} fill="#fee761" /> : null
            )
          )
        )}
      </svg>
    </button>
  );
}

export function Bau({ aberto = false }) {
  const { avisar } = useContext(ContextoDaCena);
  const ligado = Boolean(aberto);

  useEffect(() => {
    avisar('bau', ligado);
  }, [avisar, ligado]);

  return (
    <Sprite
      desenho={ligado ? BAU : BAU_FECHADO}
      className="masmorra masmorra--bau"
      data-masmorra="bau"
      data-aberto={String(ligado)}
    />
  );
}

// Fica fora do livro de propósito: a pista está rabiscada no código da fase 5.
// Desenhada em qualquer lugar, abre a sala secreta do espelho.
export function Passagem() {
  useEffect(() => {
    abrirSala('espelho');
  }, []);

  return <Sprite desenho={PASSAGEM} className="masmorra masmorra--passagem" data-masmorra="passagem" />;
}

// O vidro do espelho mostra o texto que receber. O data-rn="Text" é porque, no modo
// Mobile, ele faz o papel de um <Text>: o texto dentro dele não conta como solto.
export function Reflexo({ texto = '' }) {
  const { avisar } = useContext(ContextoDaCena);
  const mostrado = texto === null || texto === undefined ? '' : String(texto);

  useEffect(() => {
    avisar('reflexo', mostrado);
  }, [avisar, mostrado]);

  return (
    <span className="masmorra masmorra--reflexo" data-masmorra="reflexo" data-rn="Text" data-texto={mostrado}>
      {mostrado || '\u00a0'}
    </span>
  );
}

// Toca do Bugado: o que ele roubou são os acessórios da loja, desenhados soltos
const DESENHOS_DOS_ITENS = Object.fromEntries(
  Object.entries(ACESSORIOS).map(([id, acessorio]) => [id, { camadas: [acessorio.frente.linhas] }])
);

const semAcento = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

// avisa a cena quando aparece e quando some (devolvido)
export function Item({ nome }) {
  const { avisar } = useContext(ContextoDaCena);
  const id = useId();
  const chave = semAcento(nome);
  const desenho = DESENHOS_DOS_ITENS[chave];

  useEffect(() => {
    avisar('item', { id, nome: chave, presente: true });
    return () => avisar('item', { id, nome: chave, presente: false });
  }, [avisar, id, chave]);

  return (
    <span className="masmorra masmorra--item" data-masmorra="item" data-nome={chave} role="img" aria-label={String(nome ?? '')}>
      {desenho ? <Sprite desenho={desenho} /> : <Icone nome="pergunta" />}
    </span>
  );
}
