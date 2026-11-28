// Salas secretas: fases bônus que ficam escondidas no mapa até alguém achar a passagem.
// Cada uma abre de um jeito:
//   bau     - achar 5 segredos nas salas
//   espelho - desenhar a <Passagem />, uma peça da masmorra que não está no livro
//   toca    - consertar 8 bugs numa rodada só da Caça aos bugs
export const IDS_DAS_SECRETAS = ['bau', 'espelho', 'toca'];

export const SEGREDOS_PRO_BAU = 5;
export const BUGS_PRA_TOCA = 8;

// igual aos segredos e às conquistas: quem acha avisa, o App guarda e mostra
const EVENTO = 'masmorra:sala-secreta';

export function abrirSala(id) {
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: id }));
}

export function ouvirSalas(funcao) {
  const ouvinte = (evento) => funcao(evento.detail);
  window.addEventListener(EVENTO, ouvinte);
  return () => window.removeEventListener(EVENTO, ouvinte);
}
