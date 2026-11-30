import { carregarMotor } from '../../motor/carregarMotor';
import { pegarComponente } from '../../motor/componente';
import { erro, ok, quase } from '../../motor/testar';
import { embaralhar } from '../doDia';
import { listarMutacoes } from './mutar';
import { compararFotos, descreverDiferenca, quando, rodarRoteiro } from './roteiro';
import { montarPeca, pecasDoDia, pecasLiberadas, semente, sortearValores } from './sorteio';

// O bug do dia é inventado na hora, no navegador de quem joga: a data escolhe uma peça,
// sorteia os nomes e números dela e um jeito de quebrar. O código quebrado roda escondido
// junto com o certo, e só vale se fizer alguma coisa diferente na tela. Como tudo sai da
// data, todo mundo que passou das mesmas fases recebe o mesmo bug, sem servidor nenhum.

function montarBug({ peca, valores, cena, mutacao, diferenca, original, dia, modo }) {
  const momento = quando({ indice: diferenca.indice, roteiro: cena.roteiro, props: cena.props, modo });
  const sintoma = `${momento}, ${descreverDiferenca(diferenca)}.`;
  // a lupa acha a linha pelo texto dela (a pessoa pode mudar linhas de lugar); se o
  // mesmo texto aparece mais de uma vez, vale o número da linha
  const linhas = mutacao.codigo.split('\n');
  const textoDaLinha = linhas[mutacao.linha - 1]?.trim();
  const unica = Boolean(textoDaLinha) && linhas.filter((linha) => linha.trim() === textoDaLinha).length === 1;
  const funcoesDaCena = Object.fromEntries(cena.funcoes.map((nome) => [nome, () => {}]));

  return {
    id: `gerado-${dia}-${peca.id}`,
    gerado: true,
    fase: peca.fase,
    conceito: mutacao.conceito,
    tipo: mutacao.tipo,
    peca: peca.id,
    componente: peca.componente,
    arquivo: peca.arquivo,
    marca: unica ? textoDaLinha : undefined,
    linha: mutacao.linha,
    pista: mutacao.pista,
    missao: `${peca.sobre(valores)} ${sintoma}`,
    codigo: { [modo]: mutacao.codigo },
    original: cena.codigo,
    props: { ...cena.props, ...funcoesDaCena },
    rotas: cena.rotas,
    // o conserto vale se fizer o mesmo que o código certo em cada passo do roteiro
    async testar({ montar, modo: modoDoTeste, traduzir }) {
      const obtido = await rodarRoteiro(montar, { ...cena, modo: modoDoTeste });
      const diferente = compararFotos(original.fotos, obtido.fotos);
      if (!diferente) return ok('Consertado!');
      const contexto = quando({ indice: diferente.indice, roteiro: cena.roteiro, props: cena.props, modo: modoDoTeste });
      if (diferente.obtida.quebrou && obtido.erro) return erro(`${contexto}, a tela quebra. ${traduzir(obtido.erro)}`);
      return quase(`Ainda não. ${contexto}, ${descreverDiferenca(diferente, { comparando: true })}.`);
    },
  };
}

async function quebrarPeca({ peca, ciclo }, dia, modo, fases, executar) {
  const valores = sortearValores(peca, dia);
  const cena = montarPeca(peca, valores, modo);
  const rodar = (codigo) => {
    const erros = [];
    const montar = (ambiente) => {
      const modulo = executar(codigo, modo, new Set(), { ambiente, aoErroEmEvento: (e) => erros.push(e) });
      const { Componente, problema } = pegarComponente(modulo, peca.componente);
      if (!Componente) throw new Error(problema);
      return Componente;
    };
    return rodarRoteiro(montar, { ...cena, modo, erros });
  };

  const original = await rodar(cena.codigo);
  if (original.erro) return null;
  const mutacoes = listarMutacoes(cena.codigo, fases);
  if (!mutacoes.length) return null;
  // só servem os jeitos de quebrar que mudam alguma coisa na tela (quebrado que faz o
  // mesmo que o certo não é bug que dê pra achar)
  const visiveis = [];
  for (const mutacao of embaralhar(mutacoes, semente(`${peca.id}|${modo}`))) {
    const resultado = await rodar(mutacao.codigo);
    const diferenca = compararFotos(original.fotos, resultado.fotos);
    if (diferenca) visiveis.push({ mutacao, diferenca });
  }
  if (!visiveis.length) return null;

  // os erros do assunto da peça vêm antes; os de JSX básico (chaves, return) ficam pras
  // peças da primeira fase. A cada volta do rodízio a peça troca de tipo de erro, e só
  // repete um tipo (em outro lugar do código) depois de passar por todos
  const basico = ({ mutacao }) => mutacao.fase === 'placa' && peca.fase !== 'placa';
  const doAssunto = visiveis.filter((visivel) => !basico(visivel));
  const grupo = doAssunto.length ? doAssunto : visiveis;
  const tipos = [...new Set(grupo.map(({ mutacao }) => mutacao.tipo))];
  const tipo = tipos[ciclo % tipos.length];
  const doTipo = grupo.filter(({ mutacao }) => mutacao.tipo === tipo);
  const { mutacao, diferenca } = doTipo[Math.floor(ciclo / tipos.length) % doTipo.length];
  return montarBug({ peca, valores, cena, mutacao, diferenca, original, dia, modo });
}

async function gerar(dia, modo, fases) {
  const liberadas = pecasLiberadas(fases);
  if (!liberadas.length) return null;
  const { executar } = await carregarMotor();
  for (const candidata of pecasDoDia(liberadas, dia)) {
    const bug = await quebrarPeca(candidata, dia, modo, fases, executar);
    if (bug) return bug;
  }
  return null;
}

// um de cada vez (os testes escondidos não se misturam) e cada dia uma vez só
const prontos = new Map();
let fila = Promise.resolve();

export function gerarBugDoDia(dia, modo, fases) {
  const chave = `${dia}|${modo}|${[...fases].sort().join(',')}`;
  if (!prontos.has(chave)) {
    const promessa = fila.then(() => gerar(dia, modo, fases));
    fila = promessa.catch(() => {});
    prontos.set(
      chave,
      promessa.catch((e) => {
        prontos.delete(chave);
        throw e;
      })
    );
  }
  return prontos.get(chave);
}
