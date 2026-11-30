import { Parser } from 'acorn';
import jsx from 'acorn-jsx';

// Os jeitos de quebrar um componente que funciona. Cada operador procura no código os
// lugares onde dá pra cometer um erro comum e diz como o código fica com o erro.
// Aqui nada roda, só se lê o código (os testes do Node usam este arquivo direto).

const Leitor = Parser.extend(jsx());

export const lerCodigo = (codigo) => Leitor.parse(codigo, { ecmaVersion: 'latest', sourceType: 'module' });

const ehFuncao = (no) => ['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression'].includes(no?.type);
const ehJSX = (no) => /^JSX(Element|Fragment)$/.test(no?.type ?? '');
const ehComponente = (abertura) =>
  abertura?.type === 'JSXOpeningElement' && abertura.name.type === 'JSXIdentifier' && /^[A-Z]/.test(abertura.name.name);
const ehEvento = (no) => no.type === 'JSXAttribute' && no.name.type === 'JSXIdentifier' && /^on[A-Z]/.test(no.name.name);
const expressaoDo = (atributo) => (atributo.value?.type === 'JSXExpressionContainer' ? atributo.value.expression : null);
const metodo = (no, nome) =>
  no?.type === 'CallExpression' && no.callee.type === 'MemberExpression' && !no.callee.computed && no.callee.property.name === nome;

// props que alguém escreveria em inglês sem perceber
const EM_INGLES = {
  nome: 'name',
  cor: 'color',
  texto: 'text',
  titulo: 'title',
  vida: 'life',
  valor: 'value',
  idade: 'age',
  dono: 'owner',
  cura: 'heal',
  preco: 'price',
  nivel: 'level',
  preso: 'prisoner',
};

// lê o código uma vez e guarda o que os operadores precisam: os nós em ordem, quem é
// pai de quem, e os pares [valor, setValor] dos useState
function montarContexto(codigo) {
  const ast = lerCodigo(codigo);
  const nos = [];
  const pais = new Map();
  const visitar = (no, pai) => {
    nos.push(no);
    pais.set(no, pai);
    for (const valor of Object.values(no)) {
      if (Array.isArray(valor)) valor.forEach((filho) => typeof filho?.type === 'string' && visitar(filho, no));
      else if (typeof valor?.type === 'string') visitar(valor, no);
    }
  };
  visitar(ast, null);
  nos.sort((a, b) => a.start - b.start || b.end - a.end);

  const estados = [];
  for (const no of nos) {
    if (no.type !== 'VariableDeclarator' || no.id.type !== 'ArrayPattern') continue;
    if (no.init?.type !== 'CallExpression' || no.init.callee.name !== 'useState') continue;
    const [valor, setter] = no.id.elements;
    if (valor?.type === 'Identifier' && setter?.type === 'Identifier') estados.push({ valor: valor.name, setter: setter.name });
  }

  return {
    codigo,
    ast,
    nos,
    estados,
    pai: (no) => pais.get(no),
    texto: (no) => codigo.slice(no.start, no.end),
    linha: (posicao) => codigo.slice(0, posicao).split('\n').length,
    estadoDoSetter: (nome) => estados.find((estado) => estado.setter === nome),
  };
}

const inicioDaLinha = (codigo, posicao) => codigo.lastIndexOf('\n', posicao - 1) + 1;
const fimDaLinha = (codigo, posicao) => {
  const fim = codigo.indexOf('\n', posicao);
  return fim === -1 ? codigo.length : fim + 1;
};
const recuo = (codigo, posicao) => /^[ \t]*/.exec(codigo.slice(inicioDaLinha(codigo, posicao)))[0];
// apaga as linhas inteiras de um comando
const tirarLinhas = (ctx, no) => ({ inicio: inicioDaLinha(ctx.codigo, no.start), fim: fimDaLinha(ctx.codigo, no.end), texto: '' });

const chamadasDeSetter = (ctx) =>
  ctx.nos.filter((no) => no.type === 'CallExpression' && no.callee.type === 'Identifier' && ctx.estadoDoSetter(no.callee.name));

// atributos de componente nosso (<Pocao cura={3} />), não de tag do HTML
const atributosDeComponente = (ctx) => ctx.nos.filter((no) => no.type === 'JSXAttribute' && ehComponente(ctx.pai(no)));

// onClick={() => atirar('fogo')}: arrow sem parâmetro que só chama uma função
const eventosComArrow = (ctx) =>
  ctx.nos
    .filter((no) => ehEvento(no) && expressaoDo(no)?.type === 'ArrowFunctionExpression')
    .map((atributo) => ({ atributo, arrow: expressaoDo(atributo), corpo: expressaoDo(atributo).body }))
    .filter(({ arrow, corpo }) => arrow.params.length === 0 && corpo.type === 'CallExpression' && corpo.callee.type === 'Identifier');

// a condição decide alguma coisa (if, ? :, disabled, const pode = ...), não desenha
function emTeste(ctx, no) {
  let atual = no;
  let pai = ctx.pai(atual);
  while (pai?.type === 'LogicalExpression' || (pai?.type === 'UnaryExpression' && pai.operator === '!')) {
    atual = pai;
    pai = ctx.pai(atual);
  }
  if (pai?.type === 'IfStatement' || pai?.type === 'ConditionalExpression') return pai.test === atual;
  if (pai?.type === 'VariableDeclarator') return true;
  return pai?.type === 'JSXExpressionContainer' && ctx.pai(pai)?.type === 'JSXAttribute';
}

// o texto do operador na troca: acha o sinal entre os dois lados da conta
const trocarSinal = (ctx, no, novo) => {
  const posicao = ctx.codigo.indexOf(no.operator, no.left.end);
  return { inicio: posicao, fim: posicao + no.operator.length, texto: novo };
};

export const OPERADORES = [
  {
    tipo: 'return-solto',
    fase: 'placa',
    conceito: 'JSX',
    pista: 'Um return sozinho na linha não devolve o que vem embaixo.',
    achar(ctx) {
      return ctx.nos
        .filter((no) => no.type === 'ReturnStatement' && ehJSX(no.argument))
        .flatMap((no) => {
          const abre = ctx.codigo.indexOf('(', no.start);
          if (abre === -1 || abre > no.argument.start || !ctx.codigo.slice(abre, no.argument.start).includes('\n')) return [];
          return [
            {
              linha: ctx.linha(no.start),
              trocas: [
                { inicio: no.start + 'return'.length, fim: abre + 1, texto: '' },
                { inicio: no.argument.end, fim: no.end, texto: ';' },
              ],
            },
          ];
        });
    },
  },
  {
    tipo: 'sem-parenteses',
    fase: 'placa',
    conceito: 'JSX',
    pista: 'Sem parênteses, a função não roda.',
    achar(ctx) {
      return ctx.nos
        .filter(
          (no) =>
            ['toUpperCase', 'toLowerCase', 'trim'].some((nome) => metodo(no, nome)) &&
            no.arguments.length === 0 &&
            ctx.pai(no)?.type === 'JSXExpressionContainer'
        )
        .map((no) => ({ linha: ctx.linha(no.start), trocas: [{ inicio: no.callee.end, fim: no.end, texto: '' }] }));
    },
  },
  {
    tipo: 'comentario',
    fase: 'placa',
    conceito: 'JSX',
    pista: 'Dentro do JSX, o // não é comentário.',
    achar(ctx) {
      return ctx.nos
        .filter((no) => no.type === 'JSXExpressionContainer' && no.expression.type === 'JSXEmptyExpression')
        .flatMap((no) => {
          const comentario = /^\{\/\*\s*(.+?)\s*\*\/\}$/.exec(ctx.texto(no));
          if (!comentario) return [];
          return [{ linha: ctx.linha(no.start), trocas: [{ inicio: no.start, fim: no.end, texto: `// ${comentario[1]}` }] }];
        });
    },
  },
  {
    tipo: 'sem-chaves',
    fase: 'placa',
    conceito: 'JSX',
    pista: 'Sem chaves, o JSX mostra o nome escrito, e não o valor.',
    achar(ctx) {
      return ctx.nos
        .filter((no) => {
          if (no.type !== 'JSXExpressionContainer' || !ehJSX(ctx.pai(no))) return false;
          const { expression: expressao } = no;
          if (expressao.type === 'Identifier') return expressao.name !== 'children';
          return expressao.type === 'MemberExpression' && !expressao.computed && expressao.object.type === 'Identifier';
        })
        .map((no) => ({ linha: ctx.linha(no.start), trocas: [{ inicio: no.start, fim: no.end, texto: ctx.texto(no.expression) }] }));
    },
  },
  {
    tipo: 'prop-texto',
    fase: 'crachas',
    conceito: 'props',
    pista: 'Entre aspas, a prop chega como texto.',
    achar(ctx) {
      return atributosDeComponente(ctx)
        .filter((no) => expressaoDo(no)?.type === 'Literal' && typeof expressaoDo(no).value === 'number')
        .map((no) => ({
          linha: ctx.linha(no.start),
          trocas: [{ inicio: no.value.start, fim: no.value.end, texto: `"${expressaoDo(no).value}"` }],
        }));
    },
  },
  {
    tipo: 'prop-falsa',
    fase: 'crachas',
    conceito: 'props',
    pista: 'Entre aspas, o false vira texto, e texto com letra conta como verdadeiro.',
    achar(ctx) {
      return atributosDeComponente(ctx)
        .filter((no) => expressaoDo(no)?.type === 'Literal' && expressaoDo(no).value === false)
        .map((no) => ({ linha: ctx.linha(no.start), trocas: [{ inicio: no.value.start, fim: no.value.end, texto: '"false"' }] }));
    },
  },
  {
    tipo: 'prop-em-ingles',
    fase: 'crachas',
    conceito: 'props',
    pista: 'O nome da prop precisa ser igual em quem manda e em quem recebe.',
    achar(ctx) {
      return atributosDeComponente(ctx)
        .filter((no) => no.name.type === 'JSXIdentifier' && Object.hasOwn(EM_INGLES, no.name.name))
        .map((no) => ({
          linha: ctx.linha(no.start),
          trocas: [{ inicio: no.name.start, fim: no.name.end, texto: EM_INGLES[no.name.name] }],
        }));
    },
  },
  {
    tipo: 'children',
    fase: 'crachas',
    conceito: 'props',
    pista: 'O que vai entre as tags chega numa prop com nome especial.',
    achar(ctx) {
      return ctx.nos.filter(ehFuncao).flatMap((funcao) => {
        const parametro = funcao.params[0];
        if (parametro?.type !== 'ObjectPattern') return [];
        const propriedade = parametro.properties.find((p) => p.type === 'Property' && p.shorthand && p.key.name === 'children');
        if (!propriedade) return [];
        const usos = ctx.nos.filter(
          (no) => no.type === 'Identifier' && no.name === 'children' && no.start > parametro.end && no.end <= funcao.end
        );
        if (!usos.length) return [];
        return [
          {
            linha: ctx.linha(parametro.start),
            trocas: [propriedade.key, ...usos].map((no) => ({ inicio: no.start, fim: no.end, texto: 'conteudo' })),
          },
        ];
      });
    },
  },
  {
    tipo: 'minusculo',
    fase: 'crachas',
    conceito: 'componentes',
    pista: 'No JSX, tag com letra minúscula é tag do HTML.',
    achar(ctx) {
      return ctx.ast.body
        .filter((no) => no.type === 'FunctionDeclaration' && /^[A-Z]/.test(no.id.name))
        .flatMap((funcao) => {
          const nome = funcao.id.name;
          const tags = ctx.nos.filter(
            (no) => no.type === 'JSXIdentifier' && no.name === nome && /^JSX(Opening|Closing)Element$/.test(ctx.pai(no)?.type)
          );
          if (!tags.length) return [];
          const novo = nome[0].toLowerCase() + nome.slice(1);
          return [
            {
              linha: ctx.linha(tags[0].start),
              trocas: [funcao.id, ...tags].map((no) => ({ inicio: no.start, fim: no.end, texto: novo })),
            },
          ];
        });
    },
  },
  {
    tipo: 'arrow-sem-chamar',
    fase: 'alavanca',
    conceito: 'eventos',
    pista: 'A arrow function cita a função, mas não chama.',
    achar(ctx) {
      return eventosComArrow(ctx).map(({ atributo, corpo }) => ({
        linha: ctx.linha(atributo.start),
        trocas: [{ inicio: corpo.start, fim: corpo.end, texto: corpo.callee.name }],
      }));
    },
  },
  {
    tipo: 'recebe-evento',
    fase: 'alavanca',
    conceito: 'eventos',
    pista: 'Desse jeito, a função recebe o evento do clique, e não o valor.',
    achar(ctx) {
      return eventosComArrow(ctx)
        .filter(({ corpo }) => corpo.arguments.length > 0)
        .map(({ atributo, arrow, corpo }) => ({
          linha: ctx.linha(atributo.start),
          trocas: [{ inicio: arrow.start, fim: arrow.end, texto: corpo.callee.name }],
        }));
    },
  },
  {
    tipo: 'chama-na-hora',
    fase: 'alavanca',
    conceito: 'eventos',
    pista: 'Com parênteses, a função roda na hora em que a tela desenha.',
    achar(ctx) {
      const diretos = ctx.nos
        .filter((no) => ehEvento(no) && expressaoDo(no)?.type === 'Identifier')
        .map((no) => ({ linha: ctx.linha(no.start), trocas: [{ inicio: expressaoDo(no).end, fim: expressaoDo(no).end, texto: '()' }] }));
      const semArrow = eventosComArrow(ctx).map(({ atributo, arrow, corpo }) => ({
        linha: ctx.linha(atributo.start),
        trocas: [{ inicio: arrow.start, fim: arrow.end, texto: ctx.texto(corpo) }],
      }));
      return [...diretos, ...semArrow];
    },
  },
  {
    tipo: 'sem-repassar',
    fase: 'alavanca',
    conceito: 'eventos',
    pista: 'Componente seu não repassa o evento sozinho.',
    achar(ctx) {
      return ctx.nos.filter(ehFuncao).flatMap((funcao) => {
        const parametro = funcao.params[0];
        if (parametro?.type !== 'ObjectPattern') return [];
        const eventos = parametro.properties.filter((p) => p.type === 'Property' && /^on[A-Z]/.test(p.key.name)).map((p) => p.key.name);
        return ctx.nos
          .filter((no) => ehEvento(no) && no.start > parametro.end && no.end <= funcao.end && eventos.includes(expressaoDo(no)?.name))
          .map((no) => ({ linha: ctx.linha(no.start), trocas: [{ inicio: no.start - 1, fim: no.end, texto: '' }] }));
      });
    },
  },
  {
    tipo: 'chamada-solta',
    fase: 'alavanca',
    conceito: 'eventos',
    pista: 'Sem parênteses, a função não roda.',
    achar(ctx) {
      return ctx.nos
        .filter(
          (no) =>
            no.type === 'ExpressionStatement' &&
            no.expression.type === 'CallExpression' &&
            no.expression.arguments.length === 0 &&
            no.expression.callee.type === 'Identifier'
        )
        .map((no) => ({
          linha: ctx.linha(no.start),
          trocas: [{ inicio: no.expression.callee.end, fim: no.expression.end, texto: '' }],
        }));
    },
  },
  {
    tipo: 'set-velho',
    fase: 'tocha',
    conceito: 'useState',
    pista: 'Aqui dentro, o valor do estado ainda é o de antes.',
    achar(ctx) {
      return chamadasDeSetter(ctx).flatMap((no) => {
        const [arrow] = no.arguments;
        if (no.arguments.length !== 1 || arrow.type !== 'ArrowFunctionExpression' || arrow.body.type === 'BlockStatement') return [];
        if (arrow.params.length !== 1 || arrow.params[0].type !== 'Identifier') return [];
        const parametro = arrow.params[0].name;
        const { valor } = ctx.estadoDoSetter(no.callee.name);
        const corpo = arrow.body;
        // troca o parâmetro pelo nome do estado, menos quando ele é chave de objeto ou .propriedade
        const usos = ctx.nos.filter((n) => {
          if (n.type !== 'Identifier' || n.name !== parametro || n.start < corpo.start || n.end > corpo.end) return false;
          const pai = ctx.pai(n);
          if (pai.type === 'MemberExpression' && pai.property === n && !pai.computed) return false;
          return !(pai.type === 'Property' && pai.key === n && !pai.shorthand);
        });
        let texto = ctx.texto(corpo);
        for (const uso of [...usos].sort((a, b) => b.start - a.start)) {
          texto = texto.slice(0, uso.start - corpo.start) + valor + texto.slice(uso.end - corpo.start);
        }
        return [{ linha: ctx.linha(no.start), trocas: [{ inicio: arrow.start, fim: arrow.end, texto }] }];
      });
    },
  },
  {
    tipo: 'set-sem-espalhar',
    fase: 'tocha',
    conceito: 'useState',
    pista: 'O set troca o objeto inteiro: o que não estiver nele some.',
    achar(ctx) {
      return chamadasDeSetter(ctx).flatMap((no) => {
        let objeto = no.arguments[0];
        if (objeto?.type === 'ArrowFunctionExpression') objeto = objeto.body;
        if (objeto?.type !== 'ObjectExpression' || objeto.properties.length < 2) return [];
        const [espalhar, seguinte] = objeto.properties;
        if (espalhar.type !== 'SpreadElement') return [];
        return [{ linha: ctx.linha(no.start), trocas: [{ inicio: espalhar.start, fim: seguinte.start, texto: '' }] }];
      });
    },
  },
  {
    tipo: 'lista-mutada',
    fase: 'tocha',
    conceito: 'useState',
    pista: 'Pro React perceber, a lista precisa ser nova.',
    achar(ctx) {
      return chamadasDeSetter(ctx).flatMap((no) => {
        const [lista] = no.arguments;
        const { valor, setter } = ctx.estadoDoSetter(no.callee.name);
        if (lista?.type !== 'ArrayExpression' || lista.elements.length !== 2) return [];
        const [espalhar, novo] = lista.elements;
        if (espalhar?.type !== 'SpreadElement' || espalhar.argument.name !== valor || !novo || novo.type === 'SpreadElement') return [];
        const empurrar = `${valor}.push(${ctx.texto(novo)});`;
        const guardar = `${setter}(${valor});`;
        const pai = ctx.pai(no);
        if (pai.type === 'ExpressionStatement') {
          const texto = `${empurrar}\n${recuo(ctx.codigo, pai.start)}${guardar}`;
          return [{ linha: ctx.linha(pai.start), trocas: [{ inicio: pai.start, fim: pai.end, texto }] }];
        }
        if (pai.type === 'ArrowFunctionExpression' && pai.body === no) {
          return [{ linha: ctx.linha(no.start), trocas: [{ inicio: no.start, fim: no.end, texto: `{ ${empurrar} ${guardar} }` }] }];
        }
        return [];
      });
    },
  },
  {
    tipo: 'estado-inicial',
    fase: 'tocha',
    conceito: 'useState',
    pista: 'Confira com que valor o estado começa.',
    achar(ctx) {
      return ctx.nos
        .filter(
          (no) =>
            no.type === 'CallExpression' &&
            no.callee.name === 'useState' &&
            no.arguments[0]?.type === 'Literal' &&
            typeof no.arguments[0].value === 'boolean'
        )
        .map((no) => {
          const [inicial] = no.arguments;
          return { linha: ctx.linha(no.start), trocas: [{ inicio: inicial.start, fim: inicial.end, texto: String(!inicial.value) }] };
        });
    },
  },
  {
    tipo: 'negacao',
    fase: 'portoes',
    conceito: 'condicional',
    pista: 'Essa linha não ficou ao contrário? Repare se falta um !.',
    achar(ctx) {
      return ctx.nos
        .filter((no) => no.type === 'UnaryExpression' && no.operator === '!' && ['Identifier', 'MemberExpression'].includes(no.argument.type))
        .map((no) => ({ linha: ctx.linha(no.start), trocas: [{ inicio: no.start, fim: no.argument.start, texto: '' }] }));
    },
  },
  {
    tipo: 'limite',
    fase: 'portoes',
    conceito: 'condicional',
    pista: 'O sinal de comparação inclui o próprio número? Devia?',
    achar(ctx) {
      const TROCA = { '<': '<=', '<=': '<', '>': '>=', '>=': '>' };
      return ctx.nos
        .filter((no) => no.type === 'BinaryExpression' && TROCA[no.operator])
        .map((no) => ({ linha: ctx.linha(no.start), trocas: [trocarSinal(ctx, no, TROCA[no.operator])] }));
    },
  },
  {
    tipo: 'e-ou',
    fase: 'portoes',
    conceito: 'condicional',
    pista: 'Essa condição pede as duas coisas juntas ou só uma delas?',
    achar(ctx) {
      return ctx.nos
        .filter((no) => no.type === 'LogicalExpression' && ['&&', '||'].includes(no.operator) && emTeste(ctx, no))
        .map((no) => ({ linha: ctx.linha(no.start), trocas: [trocarSinal(ctx, no, no.operator === '&&' ? '||' : '&&')] }));
    },
  },
  {
    tipo: 'igualdade',
    fase: 'portoes',
    conceito: 'condicional',
    pista: 'Essa comparação não ficou ao contrário?',
    achar(ctx) {
      const TROCA = { '===': '!==', '!==': '===' };
      return ctx.nos
        .filter((no) => no.type === 'BinaryExpression' && TROCA[no.operator])
        .map((no) => ({ linha: ctx.linha(no.start), trocas: [trocarSinal(ctx, no, TROCA[no.operator])] }));
    },
  },
  {
    tipo: 'zero-no-e',
    fase: 'portoes',
    conceito: 'condicional',
    pista: 'O React não desenha false, mas desenha o 0.',
    achar(ctx) {
      return ctx.nos
        .filter((no) => {
          if (no.type !== 'LogicalExpression' || no.operator !== '&&') return false;
          const caixa = ctx.pai(no);
          if (caixa?.type !== 'JSXExpressionContainer' || !ehJSX(ctx.pai(caixa))) return false;
          const { left: esquerda } = no;
          return esquerda.type === 'BinaryExpression' && esquerda.operator === '>' && esquerda.right.value === 0;
        })
        .map((no) => ({ linha: ctx.linha(no.start), trocas: [{ inicio: no.left.left.end, fim: no.left.end, texto: '' }] }));
    },
  },
  {
    tipo: 'ternario-trocado',
    fase: 'portoes',
    conceito: 'condicional',
    pista: 'Os dois lados do ? : estão no lugar certo?',
    achar(ctx) {
      return ctx.nos
        .filter((no) => no.type === 'ConditionalExpression')
        .map((no) => ({
          linha: ctx.linha(no.start),
          trocas: [
            { inicio: no.consequent.start, fim: no.consequent.end, texto: ctx.texto(no.alternate) },
            { inicio: no.alternate.start, fim: no.alternate.end, texto: ctx.texto(no.consequent) },
          ],
        }));
    },
  },
  {
    tipo: 'ordem-dos-ifs',
    fase: 'portoes',
    conceito: 'condicional',
    pista: 'O primeiro if que der certo é o que vale.',
    achar(ctx) {
      const ifComReturn = (no) => no?.type === 'IfStatement' && !no.alternate && no.consequent.type === 'ReturnStatement';
      return ctx.nos
        .filter((no) => no.type === 'BlockStatement')
        .flatMap((bloco) =>
          bloco.body.flatMap((atual, i) => {
            const proximo = bloco.body[i + 1];
            if (!ifComReturn(atual) || !ifComReturn(proximo)) return [];
            return [
              {
                linha: ctx.linha(atual.start),
                trocas: [
                  { inicio: atual.start, fim: atual.end, texto: ctx.texto(proximo) },
                  { inicio: proximo.start, fim: proximo.end, texto: ctx.texto(atual) },
                ],
              },
            ];
          })
        );
    },
  },
  {
    tipo: 'map-sem-return',
    fase: 'ponte',
    conceito: 'listas',
    pista: 'Com chaves, a arrow function precisa de return.',
    achar(ctx) {
      return ctx.nos
        .filter((no) => metodo(no, 'map') && no.arguments[0]?.type === 'ArrowFunctionExpression' && ehJSX(no.arguments[0].body))
        .map((no) => {
          const [arrow] = no.arguments;
          const corpo = arrow.body;
          const seta = ctx.codigo.indexOf('=>', arrow.params[arrow.params.length - 1]?.end ?? arrow.start) + 2;
          const abre = ctx.codigo.indexOf('(', seta);
          if (abre !== -1 && abre < corpo.start) {
            // (item) => (\n <li /> \n) vira (item) => {\n <li />; \n}
            const fecha = ctx.codigo.indexOf(')', corpo.end);
            return {
              linha: ctx.linha(corpo.start),
              trocas: [
                { inicio: abre, fim: abre + 1, texto: '{' },
                { inicio: corpo.end, fim: fecha + 1, texto: `;${ctx.codigo.slice(corpo.end, fecha)}}` },
              ],
            };
          }
          return { linha: ctx.linha(corpo.start), trocas: [{ inicio: corpo.start, fim: corpo.end, texto: `{ ${ctx.texto(corpo)}; }` }] };
        });
    },
  },
  {
    tipo: 'foreach',
    fase: 'ponte',
    conceito: 'listas',
    pista: 'O forEach passa pela lista, mas não devolve nada pra tela.',
    achar(ctx) {
      return ctx.nos
        .filter((no) => metodo(no, 'map') && ctx.pai(no)?.type === 'JSXExpressionContainer')
        .map((no) => ({
          linha: ctx.linha(no.start),
          trocas: [{ inicio: no.callee.property.start, fim: no.callee.property.end, texto: 'forEach' }],
        }));
    },
  },
  {
    tipo: 'sort-texto',
    fase: 'ponte',
    conceito: 'listas',
    pista: 'Sem ajuda, o sort compara como se fosse texto.',
    achar(ctx) {
      return ctx.nos
        .filter((no) => metodo(no, 'sort') && no.arguments.length === 1)
        .map((no) => ({ linha: ctx.linha(no.start), trocas: [{ inicio: no.callee.end, fim: no.end, texto: '()' }] }));
    },
  },
  {
    tipo: 'objeto-inteiro',
    fase: 'ponte',
    conceito: 'listas',
    pista: 'Cada item da lista é um objeto inteiro.',
    achar(ctx) {
      // {item.nome} dentro do map vira {item}
      return ctx.nos
        .filter((no) => metodo(no, 'map') && no.arguments[0]?.params?.[0]?.type === 'Identifier')
        .flatMap((no) => {
          const [arrow] = no.arguments;
          const item = arrow.params[0].name;
          return ctx.nos
            .filter(
              (caixa) =>
                caixa.type === 'JSXExpressionContainer' &&
                caixa.start > arrow.start &&
                caixa.end <= arrow.end &&
                ehJSX(ctx.pai(caixa)) &&
                caixa.expression.type === 'MemberExpression' &&
                caixa.expression.object.name === item
            )
            .map((caixa) => ({
              linha: ctx.linha(caixa.start),
              trocas: [{ inicio: caixa.expression.object.end, fim: caixa.expression.end, texto: '' }],
            }));
        });
    },
  },
  {
    tipo: 'deps-vazias',
    fase: 'porta',
    conceito: 'useEffect',
    pista: 'A lista no fim do efeito diz quando ele roda de novo.',
    achar(ctx) {
      return ctx.nos
        .filter((no) => no.type === 'CallExpression' && no.callee.name === 'useEffect' && no.arguments[1]?.elements?.length > 0)
        .map((no) => {
          const [, lista] = no.arguments;
          return { linha: ctx.linha(lista.start), trocas: [{ inicio: lista.start, fim: lista.end, texto: '[]' }] };
        });
    },
  },
  {
    tipo: 'sem-limpeza',
    fase: 'porta',
    conceito: 'useEffect',
    pista: 'Quem liga um intervalo precisa desligar.',
    achar(ctx) {
      return ctx.nos
        .filter((no) => no.type === 'CallExpression' && no.callee.name === 'useEffect' && no.arguments[0]?.body?.type === 'BlockStatement')
        .flatMap((no) =>
          no.arguments[0].body.body
            .filter((comando) => comando.type === 'ReturnStatement' && ehFuncao(comando.argument))
            .map((comando) => ({ linha: ctx.linha(comando.start), trocas: [tirarLinhas(ctx, comando)] }))
        );
    },
  },
  {
    tipo: 'json-esquecido',
    fase: 'mensageiro',
    conceito: 'API',
    pista: 'A resposta do fetch ainda não é o dado: ela precisa virar JSON.',
    achar(ctx) {
      return ctx.nos
        .filter(
          (no) =>
            metodo(no, 'then') && no.arguments[0]?.type === 'ArrowFunctionExpression' && metodo(no.arguments[0].body, 'json')
        )
        .map((no) => ({ linha: ctx.linha(no.callee.property.start), trocas: [{ inicio: no.callee.object.end, fim: no.end, texto: '' }] }));
    },
  },
  {
    tipo: 'dado-embrulhado',
    fase: 'mensageiro',
    conceito: 'API',
    pista: 'Confira no comentário o formato da resposta.',
    achar(ctx) {
      return chamadasDeSetter(ctx)
        .filter((no) => {
          const [argumento] = no.arguments;
          return argumento?.type === 'MemberExpression' && !argumento.computed && argumento.object.type === 'Identifier';
        })
        .map((no) => ({
          linha: ctx.linha(no.start),
          trocas: [{ inicio: no.arguments[0].object.end, fim: no.arguments[0].end, texto: '' }],
        }));
    },
  },
  {
    tipo: 'sem-fim-carregando',
    fase: 'mensageiro',
    conceito: 'API',
    pista: 'Alguém precisa avisar que a resposta chegou.',
    achar(ctx) {
      return ctx.nos
        .filter(
          (no) =>
            no.type === 'ExpressionStatement' &&
            no.expression.type === 'CallExpression' &&
            no.expression.callee.type === 'Identifier' &&
            ctx.estadoDoSetter(no.expression.callee.name) &&
            no.expression.arguments[0]?.value === false
        )
        .map((no) => ({ linha: ctx.linha(no.start), trocas: [tirarLinhas(ctx, no)] }));
    },
  },
  {
    tipo: 'sem-guarda',
    fase: 'mensageiro',
    conceito: 'API',
    pista: 'Antes da resposta chegar, ainda não tem dado nenhum.',
    achar(ctx) {
      return ctx.nos
        .filter(
          (no) =>
            no.type === 'IfStatement' &&
            !no.alternate &&
            no.consequent.type === 'ReturnStatement' &&
            ehJSX(no.consequent.argument) &&
            no.test.type === 'UnaryExpression' &&
            no.test.operator === '!'
        )
        .map((no) => ({ linha: ctx.linha(no.start), trocas: [tirarLinhas(ctx, no)] }));
    },
  },
  {
    tipo: 'teto',
    fase: 'guardiao',
    conceito: 'tudo junto',
    pista: 'Essa conta precisa de um limite.',
    achar(ctx) {
      return ctx.nos
        .filter((no) => (metodo(no, 'min') || metodo(no, 'max')) && no.callee.object.name === 'Math' && no.arguments.length === 2)
        .map((no) => ({ linha: ctx.linha(no.start), trocas: [{ inicio: no.start, fim: no.end, texto: ctx.texto(no.arguments[0]) }] }));
    },
  },
  {
    tipo: 'maiuscula',
    fase: 'guardiao',
    conceito: 'tudo junto',
    pista: 'Pro includes, maiúscula e minúscula são letras diferentes.',
    achar(ctx) {
      return ctx.nos
        .filter((no) => {
          if (!metodo(no, 'toLowerCase') || no.arguments.length) return false;
          const pai = ctx.pai(no);
          const doIncludes = pai.type === 'MemberExpression' && pai.object === no && metodo(ctx.pai(pai), 'includes');
          return doIncludes || (metodo(pai, 'includes') && pai.arguments.includes(no));
        })
        .map((no) => ({ linha: ctx.linha(no.start), trocas: [{ inicio: no.callee.object.end, fim: no.end, texto: '' }] }));
    },
  },
];

export function aplicar(codigo, trocas) {
  return [...trocas]
    .sort((a, b) => b.inicio - a.inicio)
    .reduce((texto, troca) => texto.slice(0, troca.inicio) + troca.texto + texto.slice(troca.fim), codigo);
}

// todos os jeitos de quebrar esse código, com os conceitos das fases liberadas;
// cada um vem com o código já quebrado (e que ainda se lê)
export function listarMutacoes(codigo, fases) {
  const ctx = montarContexto(codigo);
  const vistos = new Set();
  const lista = [];
  for (const operador of OPERADORES) {
    if (!fases.includes(operador.fase)) continue;
    for (const sitio of operador.achar(ctx)) {
      const quebrado = aplicar(codigo, sitio.trocas);
      if (quebrado === codigo || vistos.has(quebrado)) continue;
      try {
        lerCodigo(quebrado);
      } catch {
        continue;
      }
      vistos.add(quebrado);
      const posicao = Math.min(...sitio.trocas.map((troca) => troca.inicio));
      lista.push({
        tipo: operador.tipo,
        fase: operador.fase,
        conceito: operador.conceito,
        pista: operador.pista,
        linha: sitio.linha,
        posicao,
        codigo: quebrado,
      });
    }
  }
  return lista.sort((a, b) => a.posicao - b.posicao || a.tipo.localeCompare(b.tipo));
}
