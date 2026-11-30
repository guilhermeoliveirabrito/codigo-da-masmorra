import { conferir } from '../../src/caca/conferir.js';
import { gerarBugDoDia } from '../../src/caca/gerador/index.js';

// gera o bug de um dia, do jeito que o jogo gera, e confere: o código quebrado não pode
// passar, e o código certo tem que passar sem aviso nenhum
window.conferirDia = async (dia, modo, fases) => {
  const bug = await gerarBugDoDia(dia, modo, fases);
  if (!bug) return { dia, modo, fases: fases.length, problema: 'não gerou bug' };
  const quebrado = await conferir(bug, bug.codigo[modo], modo);
  const certo = await conferir(bug, bug.original, modo);
  let problema = null;
  if (quebrado.tipo === 'ok') problema = 'o código quebrado passou';
  else if (certo.tipo !== 'ok') problema = `o código certo não passou: ${certo.mensagem}`;
  else if (certo.avisos.length) problema = `aviso no código certo: ${certo.avisos[0]}`;
  return { dia, modo, fases: fases.length, peca: bug.peca, jeito: bug.tipo, arquivo: bug.arquivo, problema };
};
