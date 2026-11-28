// as secretas aparecem como "Segredo" até alguém ganhar; a pista é o que dá pra saber antes
export const CONQUISTAS = [
  { id: 'primeiro-passo', titulo: 'Primeiro passo', descricao: 'Passou da primeira fase.' },
  { id: 'de-primeira', titulo: 'De primeira', descricao: 'Passou de uma fase logo no primeiro Rodar.' },
  { id: 'sem-ajuda', titulo: 'Sem mapa', descricao: 'Passou de uma fase sem pedir nenhuma dica.' },
  { id: 'teimoso', titulo: 'Teimoso', descricao: 'Errou 5 vezes na mesma fase e passou mesmo assim.' },
  { id: 'loop', titulo: 'Domador de loops', descricao: 'Travou a masmorra num loop sem fim. Acontece nas melhores famílias.' },
  { id: 'cientista', titulo: 'Cientista', descricao: 'Mexeu numa demonstração do livro.' },
  { id: 'bilingue', titulo: 'Bilíngue', descricao: 'Fez a mesma fase no modo Web e no Mobile.' },
  { id: 'tagarela', titulo: 'Tagarela', descricao: 'Puxou conversa com os personagens 10 vezes.' },
  { id: 'estrelas', titulo: 'Céu estrelado', descricao: 'Conseguiu 3 estrelas em 5 fases.' },
  { id: 'guardiao', titulo: 'Canção de ninar', descricao: 'Fez o Guardião dormir.' },
  { id: 'web', titulo: 'Mestre da Web', descricao: 'Terminou todas as fases no modo Web.' },
  { id: 'mobile', titulo: 'Mestre do Mobile', descricao: 'Terminou todas as fases no modo Mobile.' },
  { id: 'explorador', titulo: 'Explorador', descricao: 'Achou todos os segredos escondidos na masmorra.' },
  { id: 'fregues', titulo: 'Freguês', descricao: 'Comprou alguma coisa na loja.' },
  { id: 'cacador', titulo: 'Caçador de bugs', descricao: 'Consertou 5 bugs numa rodada só da Caça aos bugs.' },
  { id: 'combo', titulo: 'Combo máximo', descricao: 'Chegou no combo x5 da Caça aos bugs.' },
  { id: 'sequencia', titulo: 'Sete dias seguidos', descricao: 'Consertou o bug do dia sete dias seguidos.' },
  {
    id: 'gato',
    titulo: 'Amigo do gato',
    descricao: 'Fez carinho no gato da masmorra.',
    secreta: true,
    pista: 'De vez em quando alguém atravessa a sala.',
  },
  { id: 'coruja', titulo: 'Coruja', descricao: 'Jogou depois da meia-noite.', secreta: true, pista: 'Tem coisa que só acontece tarde da noite.' },
  {
    id: 'tesouro',
    titulo: 'Caça ao tesouro',
    descricao: 'Abriu o baú da sala secreta.',
    secreta: true,
    pista: 'Um baú espera quem coleciona segredos.',
  },
  {
    id: 'espelho',
    titulo: 'Do outro lado',
    descricao: 'Fez o espelho da sala secreta dizer ABRA.',
    secreta: true,
    pista: 'Nem toda peça da masmorra está no livro.',
  },
  {
    id: 'toca',
    titulo: 'Goblin do bem',
    descricao: 'Arrumou o tesouro do Bugado e ganhou o Bugadinho.',
    secreta: true,
    pista: 'O Bugado também tem uma casa.',
  },
  {
    id: 'fucador',
    titulo: 'Fuçador',
    descricao: 'Achou o recado escondido no console do navegador.',
    secreta: true,
    pista: 'Programador que fuça acha coisa onde ninguém olha.',
  },
];

// qualquer parte do jogo avisa que ganhou uma conquista; o App guarda e mostra o aviso
const EVENTO = 'masmorra:conquista';

export function conquistar(id) {
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: id }));
}

export function ouvirConquistas(funcao) {
  const ouvinte = (evento) => funcao(evento.detail);
  window.addEventListener(EVENTO, ouvinte);
  return () => window.removeEventListener(EVENTO, ouvinte);
}
