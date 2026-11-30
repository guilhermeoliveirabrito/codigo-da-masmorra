import { bugDoDia, numeroDoDia, somarDias, sorteador } from '../doDia.js';
import { paraCelular } from './celular.js';
import { PECAS } from './pecas.js';

// A parte do bug do dia que só depende da data: qual peça, com quais nomes e números.
// Não desenha nada, então os testes do Node usam este arquivo direto.

// um número fixo pra cada texto: cada peça tem o seu sorteio
export function semente(texto) {
  let numero = 2166136261;
  for (const letra of texto) numero = Math.imul(numero ^ letra.charCodeAt(0), 16777619);
  return numero >>> 0;
}

export function sortearValores(peca, dia) {
  const sortear = sorteador(semente(`${dia}|${peca.id}`));
  return Object.fromEntries(
    Object.entries(peca.variaveis ?? {}).map(([nome, opcoes]) => [nome, opcoes[Math.floor(sortear() * opcoes.length)]])
  );
}

// a peça pronta pra rodar num modo: código, props, rotas do fetch e roteiro
export function montarPeca(peca, valores, modo) {
  const web = peca.codigo(valores);
  return {
    codigo: modo === 'web' ? web : paraCelular(web),
    props: peca.props?.(valores) ?? {},
    funcoes: peca.funcoes ?? [],
    rotas: peca.rotas?.(valores) ?? {},
    roteiro: peca.roteiro?.(valores) ?? [],
  };
}

export const pecasLiberadas = (fases) => PECAS.filter((peca) => fases.includes(peca.fase));

// a peça do dia segue o rodízio do bug do dia: todas aparecem antes de alguma repetir.
// Se ela não der um bug (não devia acontecer), vão as dos dias seguintes
export function pecasDoDia(liberadas, dia) {
  const vistas = new Set();
  const lista = [];
  for (let passo = 0; lista.length < liberadas.length && passo < liberadas.length * 3; passo++) {
    const data = somarDias(dia, passo);
    const peca = bugDoDia(liberadas, data);
    if (vistas.has(peca.id)) continue;
    vistas.add(peca.id);
    lista.push({ peca, ciclo: Math.floor(numeroDoDia(dia) / liberadas.length) });
  }
  return lista;
}
