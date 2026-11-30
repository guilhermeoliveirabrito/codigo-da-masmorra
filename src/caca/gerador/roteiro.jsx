import { useState } from 'react';
import { flushSync } from 'react-dom';
import { criarRelogio, criarServidor } from '../../motor/ambiente';
import { acharTextoSolto, desenharEscondido, lerTexto, normalizar } from '../../motor/testar';

// Roda o roteiro de uma peça e tira uma "foto" depois de cada passo: o texto da tela,
// os botões (e se estão bloqueados), quem foi chamado e se quebrou. Comparando as fotos
// do código certo com as de outro código, dá pra saber se ele faz a mesma coisa.

const esperar = (ms) => new Promise((pronto) => setTimeout(pronto, ms));

// deixa o teste trocar as props com o componente na tela
function Palco({ Componente, inicial, controle }) {
  const [props, setProps] = useState(inicial);
  controle.mudar = (novas) => setProps((atuais) => ({ ...atuais, ...novas }));
  return <Componente {...props} />;
}

const seletorDeBotao = (modo) => (modo === 'web' ? 'button' : '[data-rn="Pressable"]');

// o texto da tela fora dos botões (os botões entram na foto separados), com uma barra
// entre um elemento e outro: “Cofrinho da Duda / Moedas: 3”
function lerTela(container) {
  const andarilho = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
    acceptNode: (no) => (no.parentElement.closest('button') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const partes = [];
  let paiDaUltima = null;
  for (let no = andarilho.nextNode(); no; no = andarilho.nextNode()) {
    if (partes.length && no.parentNode === paiDaUltima) partes[partes.length - 1] += no.textContent;
    else if (no.textContent.trim()) {
      partes.push(no.textContent);
      paiDaUltima = no.parentNode;
    }
  }
  return partes
    .map((parte) => parte.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join(' / ');
}

function lerBotoes(container, modo) {
  return [...container.querySelectorAll(seletorDeBotao(modo))].map((botao) => ({
    texto: lerTexto(botao),
    bloqueado: botao.disabled,
  }));
}

function acharBotao(container, modo, texto) {
  const botoes = [...container.querySelectorAll(seletorDeBotao(modo))];
  const procurado = normalizar(texto);
  return (
    botoes.find((botao) => normalizar(botao.textContent) === procurado) ??
    botoes.find((botao) => normalizar(botao.textContent).includes(procurado))
  );
}

// como o valor aparece na lista de chamadas: atirar('fogo'), avisar(evento)
export function mostrarValor(valor) {
  if (typeof valor === 'string') return `'${valor}'`;
  if (valor === null || ['number', 'boolean', 'undefined'].includes(typeof valor)) return String(valor);
  if (typeof valor === 'object' && ('nativeEvent' in valor || 'target' in valor)) return 'evento';
  return Array.isArray(valor) ? 'uma lista' : 'um objeto';
}

// depois que a resposta do servidor chega, o React desenha numa tarefa separada
async function assentar() {
  for (let vez = 0; vez < 6; vez++) await esperar(12);
}

// montar(ambiente) roda o código com o relógio e o fetch de mentira e devolve o componente.
// erros: onde o código avisa erro de clique e de efeito (quando quem chama consegue ver)
export async function rodarRoteiro(montar, { modo, props = {}, funcoes = [], rotas = {}, roteiro = [], erros = [] }) {
  const relogio = criarRelogio();
  const servidor = criarServidor(rotas);
  const chamadas = [];
  const espioes = Object.fromEntries(
    funcoes.map((nome) => [
      nome,
      (...valores) => {
        chamadas.push(`${nome}(${valores.map(mostrarValor).join(', ')})`);
      },
    ])
  );

  let Componente;
  try {
    Componente = montar({ ...relogio.ambiente, fetch: servidor.fetch });
  } catch (erro) {
    return { fotos: [{ quebrou: true, texto: '', botoes: [], chamadas: [], solto: false }], erro };
  }

  const controle = {};
  const teste = desenharEscondido(<Palco Componente={Componente} inicial={{ ...props, ...espioes }} controle={controle} />);
  const fotos = [];
  let desmontado = false;
  const andar = (ms) => relogio.avancar(ms, (funcao) => flushSync(funcao));
  const erroAgora = () => teste.erro ?? relogio.erro ?? erros[0] ?? null;
  const fotografar = () => {
    fotos.push({
      texto: desmontado ? '' : lerTela(teste.container),
      botoes: desmontado ? [] : lerBotoes(teste.container, modo),
      chamadas: chamadas.splice(0),
      solto: (!desmontado && modo === 'mobile' && acharTextoSolto(teste.container)) || false,
      quebrou: Boolean(erroAgora()),
    });
  };

  try {
    fotografar();
    for (const passo of roteiro) {
      if (erroAgora()) break;
      if (passo.clicar) {
        const botao = acharBotao(teste.container, modo, passo.clicar);
        if (botao) teste.clicar(botao);
      } else if (passo.digitar !== undefined) {
        const campo = teste.container.querySelector('input');
        if (campo) teste.digitar(campo, passo.digitar);
      } else if (passo.esperar) {
        andar(passo.esperar);
      } else if (passo.props) {
        flushSync(() => controle.mudar(passo.props));
      } else if (passo.entregar) {
        servidor.entregar();
        await assentar();
      } else if (passo.desmontar) {
        teste.desmontar();
        desmontado = true;
        // o que ficou ligado depois de sair da tela continua chamando
        andar(3000);
      }
      fotografar();
    }
  } finally {
    if (!desmontado) teste.desmontar();
    servidor.desligar();
  }
  return { fotos, erro: erroAgora() };
}

const mesmosBotoes = (a, b) =>
  a.length === b.length &&
  a.every((botao, i) => normalizar(botao.texto) === normalizar(b[i].texto) && botao.bloqueado === b[i].bloqueado);

// a primeira foto em que os dois códigos se separam (ou null se fazem a mesma coisa)
export function compararFotos(esperadas, obtidas) {
  for (let indice = 0; indice < esperadas.length; indice++) {
    const esperada = esperadas[indice];
    const obtida = obtidas[indice] ?? obtidas[obtidas.length - 1];
    const diferente =
      esperada.quebrou !== obtida.quebrou ||
      esperada.solto !== obtida.solto ||
      normalizar(esperada.texto) !== normalizar(obtida.texto) ||
      !mesmosBotoes(esperada.botoes, obtida.botoes) ||
      esperada.chamadas.join('|') !== obtida.chamadas.join('|');
    if (diferente) return { indice, esperada, obtida };
  }
  return null;
}

// ---- as frases: o que aconteceu antes da diferença, e qual foi a diferença ----

const juntar = (partes) => (partes.length < 2 ? partes.join('') : `${partes.slice(0, -1).join(', ')} e ${partes[partes.length - 1]}`);
const vezes = (n) => (n === 1 ? '' : ` ${n} vezes`);
const segundos = (ms) => (ms === 1000 ? '1 segundo' : `${ms / 1000} segundos`);
const passa = (ms) => (ms === 1000 ? 'passa 1 segundo' : `passam ${segundos(ms)}`);
// o valor do jeito que se escreve no código: 'texto', [1, 2], { id: 1, nome: 'Rato' }
function comoCodigo(valor) {
  if (typeof valor === 'string') return `'${valor}'`;
  if (Array.isArray(valor)) return `[${valor.map(comoCodigo).join(', ')}]`;
  if (valor && typeof valor === 'object') {
    return `{ ${Object.entries(valor).map(([chave, item]) => `${chave}: ${comoCodigo(item)}`).join(', ')} }`;
  }
  return String(valor);
}
const codigoDaProp = (nome, valor) => `\`${nome}=${typeof valor === 'string' ? `"${valor}"` : `{${comoCodigo(valor)}}`}\``;

function frasesDosPassos(passos, modo) {
  const frases = [];
  const verbo = modo === 'web' ? 'clica' : 'toca';
  for (const passo of passos) {
    const anterior = frases[frases.length - 1];
    if (passo.clicar) {
      // cliques seguidos no mesmo botão viram um só: "clica 2 vezes em Curar"
      if (anterior?.clicar === passo.clicar) anterior.vezes += 1;
      else frases.push({ clicar: passo.clicar, vezes: 1 });
    } else if (passo.esperar) {
      if (anterior?.esperar) anterior.esperar += passo.esperar;
      else frases.push({ esperar: passo.esperar });
    } else frases.push(passo);
  }
  return frases.map((frase, i) => {
    const seguida = (chave) => frases[i - 1]?.[chave] !== undefined;
    if (frase.clicar) {
      // "você clica 2 vezes em “A”", e logo depois só "em “B”"
      if (seguida('clicar')) return `em “${frase.clicar}”${vezes(frase.vezes)}`;
      return `você ${verbo}${vezes(frase.vezes)} em “${frase.clicar}”`;
    }
    if (frase.esperar) return passa(frase.esperar);
    if (frase.digitar !== undefined) {
      if (!frase.digitar) return seguida('digitar') ? 'depois apaga' : 'você apaga a busca';
      return `${seguida('digitar') ? 'depois ' : 'você digita '}“${frase.digitar}”`;
    }
    if (frase.props) {
      const props = Object.entries(frase.props).map(([nome, valor]) => codigoDaProp(nome, valor));
      if (seguida('props')) return `depois ${juntar(props)}`;
      return props.length === 1 ? `a prop vira ${props[0]}` : `as props viram ${juntar(props)}`;
    }
    if (frase.entregar) return 'a resposta do servidor chega';
    return 'o componente sai da tela';
  });
}

// "Com `moedas={0}`, assim que aparece" / "Depois que você clica 2 vezes em “Curar”"
export function quando({ indice, roteiro, props, modo }) {
  if (indice === 0) {
    // só as props simples entram na frase (lista e objeto deixariam ela comprida demais)
    const dados = Object.entries(props).filter(([, valor]) => ['string', 'number', 'boolean'].includes(typeof valor));
    if (!dados.length) return 'Assim que aparece';
    return `Com ${juntar(dados.map(([nome, valor]) => codigoDaProp(nome, valor)))}, assim que aparece`;
  }
  return `Depois que ${juntar(frasesDosPassos(roteiro.slice(0, indice), modo))}`;
}

// um pedaço curto do texto, perto de onde os dois começam a ser diferentes
function trecho(texto, outro) {
  const palavras = texto.split(' ');
  const outras = outro.split(' ');
  let inicio = palavras.findIndex((palavra, i) => normalizar(palavra) !== normalizar(outras[i] ?? ''));
  if (inicio === -1) inicio = palavras.length;
  const de = Math.max(0, inicio - 6);
  const ate = Math.min(palavras.length, de + 14);
  return `${de > 0 ? '…' : ''}${palavras.slice(de, ate).join(' ')}${ate < palavras.length ? '…' : ''}`;
}

const mostrarChamadas = (lista) => juntar(lista.map((chamada) => `\`${chamada}\``));
const nenhumaDelas = (lista) => lista.map((chamada) => `\`${chamada}\``).join(' nem ');

const nomeDoBotao = (botao) => (botao.texto ? `“${botao.texto}”` : 'sem nome');

// o primeiro botão que mudou: sumiu, trocou de nome ou de bloqueado pra liberado
function diferencaNosBotoes(esperados, obtidos, comparando) {
  const i = esperados.findIndex(
    (botao, j) => !obtidos[j] || normalizar(botao.texto) !== normalizar(obtidos[j].texto) || botao.bloqueado !== obtidos[j].bloqueado
  );
  if (i === -1) return comparando ? `devia ter ${esperados.length} botões, mas tem ${obtidos.length}` : 'aparece um botão a mais';
  const certo = esperados[i];
  const agora = obtidos[i];
  if (!agora) return comparando ? `o botão ${nomeDoBotao(certo)} devia aparecer, mas sumiu` : `o botão ${nomeDoBotao(certo)} some`;
  if (normalizar(certo.texto) !== normalizar(agora.texto)) {
    if (!comparando) return `o botão ${nomeDoBotao(certo)} aparece ${agora.texto ? `como ${nomeDoBotao(agora)}` : 'sem nome'}`;
    return `o botão devia se chamar ${nomeDoBotao(certo)}, mas aparece ${agora.texto ? `como ${nomeDoBotao(agora)}` : 'sem nome'}`;
  }
  const estado = (botao) => (botao.bloqueado ? 'bloqueado' : 'liberado');
  if (!comparando) return `o botão ${nomeDoBotao(certo)} fica ${estado(agora)}`;
  return `o botão ${nomeDoBotao(certo)} devia ficar ${estado(certo)}, mas fica ${estado(agora)}`;
}

// a diferença numa frase: "a tela mostra ..." (pro sintoma) ou "devia ... mas ..." (pro veredito)
export function descreverDiferenca({ esperada, obtida }, { comparando = false } = {}) {
  if (obtida.quebrou && !esperada.quebrou) return 'a tela quebra';
  if (obtida.solto && !esperada.solto) return `tem um “${obtida.solto}” solto na tela, fora de um \`<Text>\``;
  if (normalizar(esperada.texto) !== normalizar(obtida.texto)) {
    const agora = obtida.texto ? `“${trecho(obtida.texto, esperada.texto)}”` : null;
    if (!comparando) return agora ? `a tela mostra ${agora}` : 'a tela fica em branco';
    const certo = esperada.texto ? `“${trecho(esperada.texto, obtida.texto)}”` : 'nada';
    return `a tela devia mostrar ${certo}, mas ${agora ? `mostra ${agora}` : 'fica em branco'}`;
  }
  if (!mesmosBotoes(esperada.botoes, obtida.botoes)) return diferencaNosBotoes(esperada.botoes, obtida.botoes, comparando);
  // diferença nas chamadas
  if (!comparando) {
    if (!obtida.chamadas.length) return `o código não chama ${nenhumaDelas(esperada.chamadas)}`;
    return `o código chama ${mostrarChamadas(obtida.chamadas)}`;
  }
  if (!esperada.chamadas.length) return `o código não devia chamar nada, mas chama ${mostrarChamadas(obtida.chamadas)}`;
  if (!obtida.chamadas.length) return `o código devia chamar ${mostrarChamadas(esperada.chamadas)}, mas não chama nada`;
  return `o código devia chamar ${mostrarChamadas(esperada.chamadas)}, mas chama ${mostrarChamadas(obtida.chamadas)}`;
}
