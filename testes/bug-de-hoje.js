// Mostra o bug de ontem, hoje e amanhã pra cada quantidade de fases feitas, em markdown.
// O workflow do bug do dia joga isso no resumo da execução. Rodar: node testes/bug-de-hoje.js
import { bugDoDia, somarDias } from '../src/caca/doDia.js';
import { FASES, liberadosAte } from './catalogo.js';

// a meia-noite que vale é a de quem joga; aqui usamos a de Brasília
const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const ontem = somarDias(hoje, -1);
const amanha = somarDias(hoje, 1);
const data = (dia) => dia.split('-').reverse().slice(0, 2).join('/');

const linhas = FASES.map((_, i) => {
  const liberados = liberadosAte(i + 1);
  const [a, b, c] = [ontem, hoje, amanha].map((dia) => bugDoDia(liberados, dia).id);
  return `| ${i + 1} | ${a} | **${b}** | ${c} |`;
});

console.log(`## Bug do dia de ${data(hoje)}

| Fases feitas | Ontem (${data(ontem)}) | Hoje (${data(hoje)}) | Amanhã (${data(amanha)}) |
| --- | --- | --- | --- |
${linhas.join('\n')}
`);
