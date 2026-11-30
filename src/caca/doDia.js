// Bug do dia: um bug por data, igual pra todo mundo que já passou das mesmas fases.
// Não depende de servidor: a data escolhe o bug, então ele vira sozinho todo dia.
// Este arquivo não importa nada de propósito: os testes rodam direto no Node.

const dois = (n) => String(n).padStart(2, '0');
const formatar = (data) => `${data.getFullYear()}-${dois(data.getMonth() + 1)}-${dois(data.getDate())}`;

// a data no relógio de quem joga (a meia-noite é a do jogador, não a do servidor)
export function hoje(agora = new Date()) {
  return formatar(agora);
}

// conta de datas em UTC, que não tem horário de verão no meio
function emUTC(dia) {
  const [ano, mes, numero] = dia.split('-').map(Number);
  return Date.UTC(ano, mes - 1, numero);
}

export function somarDias(dia, quantos) {
  const data = new Date(emUTC(dia) + quantos * 86400000);
  return `${data.getUTCFullYear()}-${dois(data.getUTCMonth() + 1)}-${dois(data.getUTCDate())}`;
}

export const ontemDe = (dia) => somarDias(dia, -1);

// 0 é domingo
export const diaDaSemana = (dia) => new Date(emUTC(dia)).getUTCDay();

// os últimos dias até hoje, do mais antigo pro mais novo
export function ultimosDias(ate, quantos) {
  return Array.from({ length: quantos }, (_, i) => somarDias(ate, i - quantos + 1));
}

// dia 0 da contagem do rodízio
const COMECO = '2026-01-01';
export const numeroDoDia = (dia) => Math.max(0, Math.round((emUTC(dia) - emUTC(COMECO)) / 86400000));

// sorteio com semente (mulberry32): a mesma semente dá sempre a mesma sequência
export function sorteador(semente) {
  let estado = semente >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function embaralhar(lista, semente) {
  const sortear = sorteador(semente);
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(sortear() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// Rodízio: os dias são divididos em ciclos do tamanho da lista, e cada ciclo tem a lista
// embaralhada de um jeito. Assim todo bug aparece uma vez antes de repetir. Se o ciclo
// novo fosse começar com o bug que fechou o anterior, ele vai pro fim: dois dias
// seguidos nunca têm o mesmo bug (com pelo menos dois liberados).
export function bugDoDia(disponiveis, dia) {
  const lista = [...disponiveis].sort((a, b) => a.id.localeCompare(b.id));
  if (lista.length < 2) return lista[0] ?? null;
  const numero = numeroDoDia(dia);
  const cicloDoDia = Math.floor(numero / lista.length);
  let ordem = [];
  let ultimoDoAnterior = null;
  for (let ciclo = 0; ciclo <= cicloDoDia; ciclo++) {
    ordem = embaralhar(lista, Math.imul(ciclo + 1, 2654435761));
    if (ordem[0] === ultimoDoAnterior) ordem.push(ordem.shift());
    ultimoDoAnterior = ordem[ordem.length - 1];
  }
  return ordem[numero % lista.length];
}

// a sequência só vale se o último bug do dia foi hoje ou ontem
export function sequenciaAtual(desafio, dia) {
  return desafio.dia === dia || desafio.dia === ontemDe(dia) ? desafio.sequencia : 0;
}

// 25 moedas, mais 5 por dia seguido (até 50)
export const moedasDoDia = (sequencia) => 25 + 5 * Math.min(sequencia, 5);

// dia passado não conta na sequência: vale um prêmio pequeno, só no primeiro conserto
export const MOEDAS_DO_DIA_PASSADO = 10;

// quantos dias pra trás o calendário mostra
export const DIAS_NO_CALENDARIO = 28;
