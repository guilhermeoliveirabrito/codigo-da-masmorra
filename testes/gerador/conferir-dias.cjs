// Gera num navegador os bugs do dia de hoje e dos próximos dias, pra todo nível (de 1 a
// 10 fases feitas) e pros dois modos, e confere cada um. Escreve um resumo em markdown;
// se algum dia não gerar bug, ou o bug não quebrar, ou o código certo não passar, sai com erro.
//
// No GitHub: npm ci, npm i --no-save esbuild puppeteer-core e o Chrome que já vem na máquina.
// Uso: node testes/gerador/conferir-dias.cjs [dias]
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

const carregar = (variavel, nome) => require(process.env[variavel] || nome);
const esbuild = carregar('ESBUILD_PATH', 'esbuild');
const puppeteer = carregar('PUPPETEER_PATH', 'puppeteer-core');

const FASES = ['placa', 'crachas', 'alavanca', 'tocha', 'portoes', 'ponte', 'rio', 'porta', 'mensageiro', 'guardiao'];
const DIAS = Number(process.argv[2] ?? 7);
const MODOS = { web: 'Web', mobile: 'Celular' };

// a data em Brasília, igual à de quem joga aqui
const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
function somarDias(dia, quantos) {
  const data = new Date(`${dia}T12:00:00Z`);
  data.setUTCDate(data.getUTCDate() + quantos);
  return data.toISOString().slice(0, 10);
}
const dataBonita = (dia) => `${dia.slice(8)}/${dia.slice(5, 7)}`;

(async () => {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'bug-do-dia-'));
  await esbuild.build({
    entryPoints: [path.join(__dirname, 'pagina.jsx')],
    bundle: true,
    outfile: path.join(pasta, 'pagina.js'),
    jsx: 'automatic',
    loader: { '.js': 'jsx' },
    define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.PROD': 'false' },
    logLevel: 'warning',
  });
  fs.writeFileSync(path.join(pasta, 'pagina.html'), '<!DOCTYPE html><meta charset="utf-8"><body><script src="pagina.js"></script>');

  const navegador = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    args: ['--no-sandbox'],
  });
  const pagina = await navegador.newPage();
  const errosDaPagina = [];
  pagina.on('pageerror', (erro) => errosDaPagina.push(erro.message));
  await pagina.goto(`file://${path.join(pasta, 'pagina.html')}`);

  const resultados = [];
  for (let n = 0; n < DIAS; n++) {
    const dia = somarDias(hoje, n);
    for (const modo of Object.keys(MODOS)) {
      for (let quantas = 1; quantas <= FASES.length; quantas++) {
        resultados.push(await pagina.evaluate((d, m, f) => window.conferirDia(d, m, f), dia, modo, FASES.slice(0, quantas)));
      }
    }
  }
  await navegador.close();
  if (process.env.SAIDA) fs.writeFileSync(process.env.SAIDA, JSON.stringify(resultados));

  const problemas = resultados.filter((r) => r.problema);
  const deHoje = resultados.filter((r) => r.dia === hoje);
  const celula = (r) => `${r.arquivo} (${r.jeito})`;
  console.log(`## Bug do dia de ${dataBonita(hoje)}\n`);
  console.log('| Fases feitas | Web | Celular |');
  console.log('| --- | --- | --- |');
  for (let quantas = 1; quantas <= FASES.length; quantas++) {
    const [web, celular] = Object.keys(MODOS).map((modo) => deHoje.find((r) => r.modo === modo && r.fases === quantas));
    console.log(`| ${quantas} | ${celula(web)} | ${celula(celular)} |`);
  }
  console.log(`\n${resultados.length} bugs gerados e conferidos (de ${dataBonita(hoje)} a ${dataBonita(somarDias(hoje, DIAS - 1))}, nos dois modos e em todo nível).`);
  if (problemas.length || errosDaPagina.length) {
    console.log('\n### Problemas\n');
    for (const r of problemas) console.log(`- ${dataBonita(r.dia)}, ${MODOS[r.modo]}, ${r.fases} fases: ${r.problema} (${r.peca}/${r.jeito})`);
    for (const erro of errosDaPagina) console.log(`- erro na página: ${erro}`);
    process.exitCode = 1;
  }
})().catch((erro) => {
  console.error(erro);
  process.exitCode = 1;
});
