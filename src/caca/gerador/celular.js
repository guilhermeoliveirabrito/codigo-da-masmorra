// Passa o código Web das peças pro React Native: <div> vira <View>, texto vai pra <Text>,
// botão vira <Pressable> com o texto dentro, e onClick vira onPress. Só entende o jeito
// como as peças são escritas (uma tag por linha), não qualquer código.

const TAGS = [
  [/<(div|ul|ol)\b/g, '<View'],
  [/<\/(div|ul|ol)>/g, '</View>'],
  [/<(p|h2|span|li)\b/g, '<Text'],
  [/<\/(p|h2|span|li)>/g, '</Text>'],
];

// onde acaba a tag de abertura: o > que não está dentro de chaves nem de aspas
// (o => de uma arrow function não conta)
function fimDaAbertura(linha, de) {
  let profundidade = 0;
  let aspas = null;
  for (let i = de; i < linha.length; i++) {
    const letra = linha[i];
    if (aspas) {
      if (letra === aspas) aspas = null;
    } else if (`'"\``.includes(letra)) aspas = letra;
    else if (letra === '{') profundidade += 1;
    else if (letra === '}') profundidade -= 1;
    else if (letra === '>' && profundidade === 0) return i;
  }
  return -1;
}

// <button ...>Texto</button> numa linha só vira três linhas, com o texto num <Text>
function expandirBotoes(linhas) {
  const saida = [];
  let dentroDeBotao = false;
  for (const linha of linhas) {
    const comeco = /^(\s*)(return )?<button\b/.exec(linha);
    if (comeco) {
      const [inicio, recuo, retorno] = comeco;
      const fim = fimDaAbertura(linha, inicio.length);
      const atributos = linha.slice(inicio.length, fim);
      const fechado = /^(.*)<\/button>(;?)$/.exec(linha.slice(fim + 1));
      if (fechado) {
        const [, conteudo, pontoEVirgula] = fechado;
        const dentro = retorno ? `${recuo}  ` : recuo;
        if (retorno) saida.push(`${recuo}return (`);
        saida.push(`${dentro}<Pressable${atributos}>`, `${dentro}  <Text>${conteudo}</Text>`, `${dentro}</Pressable>`);
        if (retorno) saida.push(`${recuo})${pontoEVirgula}`);
      } else {
        saida.push(`${recuo}${retorno ?? ''}<Pressable${atributos}>`);
        dentroDeBotao = true;
      }
      continue;
    }
    const fecha = /^(\s*)<\/button>$/.exec(linha);
    if (fecha) {
      saida.push(`${fecha[1]}</Pressable>`);
      dentroDeBotao = false;
      continue;
    }
    // texto solto dentro do botão vai pra um <Text>
    if (dentroDeBotao && !/^\s*[<{]/.test(linha)) {
      const [, recuo, conteudo] = /^(\s*)(.*)$/.exec(linha);
      saida.push(`${recuo}<Text>${conteudo}</Text>`);
      continue;
    }
    saida.push(linha);
  }
  return saida;
}

export function paraCelular(codigo) {
  let texto = expandirBotoes(codigo.split('\n')).join('\n');
  texto = texto.replace(
    /<input value=\{(\w+)\} onChange=\{\(e\) => (\w+)\(e\.target\.value\)\}/g,
    '<TextInput value={$1} onChangeText={$2}'
  );
  for (const [de, para] of TAGS) texto = texto.replace(de, para);
  texto = texto.replace(/\bonClick\b/g, 'onPress');

  const usados = ['Pressable', 'Text', 'TextInput', 'View'].filter((nome) => new RegExp(`<${nome}\\b`).test(texto));
  const importar = `import { ${usados.join(', ')} } from 'react-native';`;
  const doReact = /^import .* from 'react';\n/.exec(texto);
  if (doReact) return texto.replace(doReact[0], `${doReact[0]}${importar}\n`);
  return `${importar}\n\n${texto}`;
}
