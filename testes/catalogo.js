// Os bugs da caça, só com id e fase, lidos direto do bugs.jsx (o Node não roda JSX).
// Cada bug lá começa com as linhas `id:` e `fase:`; se esse formato mudar, os testes avisam.
import { readFileSync } from 'node:fs';

const fonte = readFileSync(new URL('../src/caca/bugs.jsx', import.meta.url), 'utf8');

export const BUGS = [...fonte.matchAll(/^ {4}id: '([^']+)',\n {4}fase: '([^']+)',$/gm)].map(([, id, fase]) => ({ id, fase }));

// as fases na ordem do jogo (os bugs estão escritos nessa ordem)
export const FASES = [...new Set(BUGS.map((bug) => bug.fase))];

// os bugs liberados pra quem passou das primeiras `quantas` fases
export const liberadosAte = (quantas) => BUGS.filter((bug) => FASES.slice(0, quantas).includes(bug.fase));
