import{C as e,O as t,S as n,_ as r,a as i,c as a,d as o,f as s,g as c,i as l,l as u,n as d,o as f,r as p,s as m,t as h,u as g,v as _,x as v,y}from"./index-DGa6I54O.js";import{n as b,r as x,t as S}from"./acorn-jsx-D_U6CPvA.js";x();var ee=t(S(),1),te=b.extend((0,ee.default)()),ne=e=>te.parse(e,{ecmaVersion:`latest`,sourceType:`module`}),C=e=>[`FunctionDeclaration`,`FunctionExpression`,`ArrowFunctionExpression`].includes(e?.type),w=e=>/^JSX(Element|Fragment)$/.test(e?.type??``),re=e=>e?.type===`JSXOpeningElement`&&e.name.type===`JSXIdentifier`&&/^[A-Z]/.test(e.name.name),T=e=>e.type===`JSXAttribute`&&e.name.type===`JSXIdentifier`&&/^on[A-Z]/.test(e.name.name),E=e=>e.value?.type===`JSXExpressionContainer`?e.value.expression:null,D=(e,t)=>e?.type===`CallExpression`&&e.callee.type===`MemberExpression`&&!e.callee.computed&&e.callee.property.name===t,O={nome:`name`,cor:`color`,texto:`text`,titulo:`title`,vida:`life`,valor:`value`,idade:`age`,dono:`owner`,cura:`heal`,preco:`price`,nivel:`level`,preso:`prisoner`};function ie(e){let t=ne(e),n=[],r=new Map,i=(e,t)=>{n.push(e),r.set(e,t);for(let t of Object.values(e))Array.isArray(t)?t.forEach(t=>typeof t?.type==`string`&&i(t,e)):typeof t?.type==`string`&&i(t,e)};i(t,null),n.sort((e,t)=>e.start-t.start||t.end-e.end);let a=[];for(let e of n){if(e.type!==`VariableDeclarator`||e.id.type!==`ArrayPattern`||e.init?.type!==`CallExpression`||e.init.callee.name!==`useState`)continue;let[t,n]=e.id.elements;t?.type===`Identifier`&&n?.type===`Identifier`&&a.push({valor:t.name,setter:n.name})}return{codigo:e,ast:t,nos:n,estados:a,pai:e=>r.get(e),texto:t=>e.slice(t.start,t.end),linha:t=>e.slice(0,t).split(`
`).length,estadoDoSetter:e=>a.find(t=>t.setter===e)}}var k=(e,t)=>e.lastIndexOf(`
`,t-1)+1,ae=(e,t)=>{let n=e.indexOf(`
`,t);return n===-1?e.length:n+1},oe=(e,t)=>/^[ \t]*/.exec(e.slice(k(e,t)))[0],A=(e,t)=>({inicio:k(e.codigo,t.start),fim:ae(e.codigo,t.end),texto:``}),j=e=>e.nos.filter(t=>t.type===`CallExpression`&&t.callee.type===`Identifier`&&e.estadoDoSetter(t.callee.name)),M=e=>e.nos.filter(t=>t.type===`JSXAttribute`&&re(e.pai(t))),N=e=>e.nos.filter(e=>T(e)&&E(e)?.type===`ArrowFunctionExpression`).map(e=>({atributo:e,arrow:E(e),corpo:E(e).body})).filter(({arrow:e,corpo:t})=>e.params.length===0&&t.type===`CallExpression`&&t.callee.type===`Identifier`);function se(e,t){let n=t,r=e.pai(n);for(;r?.type===`LogicalExpression`||r?.type===`UnaryExpression`&&r.operator===`!`;)n=r,r=e.pai(n);return r?.type===`IfStatement`||r?.type===`ConditionalExpression`?r.test===n:r?.type===`VariableDeclarator`||r?.type===`JSXExpressionContainer`&&e.pai(r)?.type===`JSXAttribute`}var P=(e,t,n)=>{let r=e.codigo.indexOf(t.operator,t.left.end);return{inicio:r,fim:r+t.operator.length,texto:n}},ce=[{tipo:`return-solto`,fase:`placa`,conceito:`JSX`,pista:`Um return sozinho na linha não devolve o que vem embaixo.`,achar(e){return e.nos.filter(e=>e.type===`ReturnStatement`&&w(e.argument)).flatMap(t=>{let n=e.codigo.indexOf(`(`,t.start);return n===-1||n>t.argument.start||!e.codigo.slice(n,t.argument.start).includes(`
`)?[]:[{linha:e.linha(t.start),trocas:[{inicio:t.start+6,fim:n+1,texto:``},{inicio:t.argument.end,fim:t.end,texto:`;`}]}]})}},{tipo:`sem-parenteses`,fase:`placa`,conceito:`JSX`,pista:`Sem parênteses, a função não roda.`,achar(e){return e.nos.filter(t=>[`toUpperCase`,`toLowerCase`,`trim`].some(e=>D(t,e))&&t.arguments.length===0&&e.pai(t)?.type===`JSXExpressionContainer`).map(t=>({linha:e.linha(t.start),trocas:[{inicio:t.callee.end,fim:t.end,texto:``}]}))}},{tipo:`comentario`,fase:`placa`,conceito:`JSX`,pista:`Dentro do JSX, o // não é comentário.`,achar(e){return e.nos.filter(e=>e.type===`JSXExpressionContainer`&&e.expression.type===`JSXEmptyExpression`).flatMap(t=>{let n=/^\{\/\*\s*(.+?)\s*\*\/\}$/.exec(e.texto(t));return n?[{linha:e.linha(t.start),trocas:[{inicio:t.start,fim:t.end,texto:`// ${n[1]}`}]}]:[]})}},{tipo:`sem-chaves`,fase:`placa`,conceito:`JSX`,pista:`Sem chaves, o JSX mostra o nome escrito, e não o valor.`,achar(e){return e.nos.filter(t=>{if(t.type!==`JSXExpressionContainer`||!w(e.pai(t)))return!1;let{expression:n}=t;return n.type===`Identifier`?n.name!==`children`:n.type===`MemberExpression`&&!n.computed&&n.object.type===`Identifier`}).map(t=>({linha:e.linha(t.start),trocas:[{inicio:t.start,fim:t.end,texto:e.texto(t.expression)}]}))}},{tipo:`prop-texto`,fase:`crachas`,conceito:`props`,pista:`Entre aspas, a prop chega como texto.`,achar(e){return M(e).filter(e=>E(e)?.type===`Literal`&&typeof E(e).value==`number`).map(t=>({linha:e.linha(t.start),trocas:[{inicio:t.value.start,fim:t.value.end,texto:`"${E(t).value}"`}]}))}},{tipo:`prop-falsa`,fase:`crachas`,conceito:`props`,pista:`Entre aspas, o false vira texto, e texto com letra conta como verdadeiro.`,achar(e){return M(e).filter(e=>E(e)?.type===`Literal`&&E(e).value===!1).map(t=>({linha:e.linha(t.start),trocas:[{inicio:t.value.start,fim:t.value.end,texto:`"false"`}]}))}},{tipo:`prop-em-ingles`,fase:`crachas`,conceito:`props`,pista:`O nome da prop precisa ser igual em quem manda e em quem recebe.`,achar(e){return M(e).filter(e=>e.name.type===`JSXIdentifier`&&Object.hasOwn(O,e.name.name)).map(t=>({linha:e.linha(t.start),trocas:[{inicio:t.name.start,fim:t.name.end,texto:O[t.name.name]}]}))}},{tipo:`children`,fase:`crachas`,conceito:`props`,pista:`O que vai entre as tags chega numa prop com nome especial.`,achar(e){return e.nos.filter(C).flatMap(t=>{let n=t.params[0];if(n?.type!==`ObjectPattern`)return[];let r=n.properties.find(e=>e.type===`Property`&&e.shorthand&&e.key.name===`children`);if(!r)return[];let i=e.nos.filter(e=>e.type===`Identifier`&&e.name===`children`&&e.start>n.end&&e.end<=t.end);return i.length?[{linha:e.linha(n.start),trocas:[r.key,...i].map(e=>({inicio:e.start,fim:e.end,texto:`conteudo`}))}]:[]})}},{tipo:`minusculo`,fase:`crachas`,conceito:`componentes`,pista:`No JSX, tag com letra minúscula é tag do HTML.`,achar(e){return e.ast.body.filter(e=>e.type===`FunctionDeclaration`&&/^[A-Z]/.test(e.id.name)).flatMap(t=>{let n=t.id.name,r=e.nos.filter(t=>t.type===`JSXIdentifier`&&t.name===n&&/^JSX(Opening|Closing)Element$/.test(e.pai(t)?.type));if(!r.length)return[];let i=n[0].toLowerCase()+n.slice(1);return[{linha:e.linha(r[0].start),trocas:[t.id,...r].map(e=>({inicio:e.start,fim:e.end,texto:i}))}]})}},{tipo:`arrow-sem-chamar`,fase:`alavanca`,conceito:`eventos`,pista:`A arrow function cita a função, mas não chama.`,achar(e){return N(e).map(({atributo:t,corpo:n})=>({linha:e.linha(t.start),trocas:[{inicio:n.start,fim:n.end,texto:n.callee.name}]}))}},{tipo:`recebe-evento`,fase:`alavanca`,conceito:`eventos`,pista:`Desse jeito, a função recebe o evento do clique, e não o valor.`,achar(e){return N(e).filter(({corpo:e})=>e.arguments.length>0).map(({atributo:t,arrow:n,corpo:r})=>({linha:e.linha(t.start),trocas:[{inicio:n.start,fim:n.end,texto:r.callee.name}]}))}},{tipo:`chama-na-hora`,fase:`alavanca`,conceito:`eventos`,pista:`Com parênteses, a função roda na hora em que a tela desenha.`,achar(e){let t=e.nos.filter(e=>T(e)&&E(e)?.type===`Identifier`).map(t=>({linha:e.linha(t.start),trocas:[{inicio:E(t).end,fim:E(t).end,texto:`()`}]})),n=N(e).map(({atributo:t,arrow:n,corpo:r})=>({linha:e.linha(t.start),trocas:[{inicio:n.start,fim:n.end,texto:e.texto(r)}]}));return[...t,...n]}},{tipo:`sem-repassar`,fase:`alavanca`,conceito:`eventos`,pista:`Componente seu não repassa o evento sozinho.`,achar(e){return e.nos.filter(C).flatMap(t=>{let n=t.params[0];if(n?.type!==`ObjectPattern`)return[];let r=n.properties.filter(e=>e.type===`Property`&&/^on[A-Z]/.test(e.key.name)).map(e=>e.key.name);return e.nos.filter(e=>T(e)&&e.start>n.end&&e.end<=t.end&&r.includes(E(e)?.name)).map(t=>({linha:e.linha(t.start),trocas:[{inicio:t.start-1,fim:t.end,texto:``}]}))})}},{tipo:`chamada-solta`,fase:`alavanca`,conceito:`eventos`,pista:`Sem parênteses, a função não roda.`,achar(e){return e.nos.filter(e=>e.type===`ExpressionStatement`&&e.expression.type===`CallExpression`&&e.expression.arguments.length===0&&e.expression.callee.type===`Identifier`).map(t=>({linha:e.linha(t.start),trocas:[{inicio:t.expression.callee.end,fim:t.expression.end,texto:``}]}))}},{tipo:`set-velho`,fase:`tocha`,conceito:`useState`,pista:`Aqui dentro, o valor do estado ainda é o de antes.`,achar(e){return j(e).flatMap(t=>{let[n]=t.arguments;if(t.arguments.length!==1||n.type!==`ArrowFunctionExpression`||n.body.type===`BlockStatement`||n.params.length!==1||n.params[0].type!==`Identifier`)return[];let r=n.params[0].name,{valor:i}=e.estadoDoSetter(t.callee.name),a=n.body,o=e.nos.filter(t=>{if(t.type!==`Identifier`||t.name!==r||t.start<a.start||t.end>a.end)return!1;let n=e.pai(t);return n.type===`MemberExpression`&&n.property===t&&!n.computed?!1:!(n.type===`Property`&&n.key===t&&!n.shorthand)}),s=e.texto(a);for(let e of[...o].sort((e,t)=>t.start-e.start))s=s.slice(0,e.start-a.start)+i+s.slice(e.end-a.start);return[{linha:e.linha(t.start),trocas:[{inicio:n.start,fim:n.end,texto:s}]}]})}},{tipo:`set-sem-espalhar`,fase:`tocha`,conceito:`useState`,pista:`O set troca o objeto inteiro: o que não estiver nele some.`,achar(e){return j(e).flatMap(t=>{let n=t.arguments[0];if(n?.type===`ArrowFunctionExpression`&&(n=n.body),n?.type!==`ObjectExpression`||n.properties.length<2)return[];let[r,i]=n.properties;return r.type===`SpreadElement`?[{linha:e.linha(t.start),trocas:[{inicio:r.start,fim:i.start,texto:``}]}]:[]})}},{tipo:`lista-mutada`,fase:`tocha`,conceito:`useState`,pista:`Pro React perceber, a lista precisa ser nova.`,achar(e){return j(e).flatMap(t=>{let[n]=t.arguments,{valor:r,setter:i}=e.estadoDoSetter(t.callee.name);if(n?.type!==`ArrayExpression`||n.elements.length!==2)return[];let[a,o]=n.elements;if(a?.type!==`SpreadElement`||a.argument.name!==r||!o||o.type===`SpreadElement`)return[];let s=`${r}.push(${e.texto(o)});`,c=`${i}(${r});`,l=e.pai(t);if(l.type===`ExpressionStatement`){let t=`${s}\n${oe(e.codigo,l.start)}${c}`;return[{linha:e.linha(l.start),trocas:[{inicio:l.start,fim:l.end,texto:t}]}]}return l.type===`ArrowFunctionExpression`&&l.body===t?[{linha:e.linha(t.start),trocas:[{inicio:t.start,fim:t.end,texto:`{ ${s} ${c} }`}]}]:[]})}},{tipo:`estado-inicial`,fase:`tocha`,conceito:`useState`,pista:`Confira com que valor o estado começa.`,achar(e){return e.nos.filter(e=>e.type===`CallExpression`&&e.callee.name===`useState`&&e.arguments[0]?.type===`Literal`&&typeof e.arguments[0].value==`boolean`).map(t=>{let[n]=t.arguments;return{linha:e.linha(t.start),trocas:[{inicio:n.start,fim:n.end,texto:String(!n.value)}]}})}},{tipo:`negacao`,fase:`portoes`,conceito:`condicional`,pista:`Essa linha não ficou ao contrário? Repare se falta um !.`,achar(e){return e.nos.filter(e=>e.type===`UnaryExpression`&&e.operator===`!`&&[`Identifier`,`MemberExpression`].includes(e.argument.type)).map(t=>({linha:e.linha(t.start),trocas:[{inicio:t.start,fim:t.argument.start,texto:``}]}))}},{tipo:`limite`,fase:`portoes`,conceito:`condicional`,pista:`O sinal de comparação inclui o próprio número? Devia?`,achar(e){let t={"<":`<=`,"<=":`<`,">":`>=`,">=":`>`};return e.nos.filter(e=>e.type===`BinaryExpression`&&t[e.operator]).map(n=>({linha:e.linha(n.start),trocas:[P(e,n,t[n.operator])]}))}},{tipo:`e-ou`,fase:`portoes`,conceito:`condicional`,pista:`Essa condição pede as duas coisas juntas ou só uma delas?`,achar(e){return e.nos.filter(t=>t.type===`LogicalExpression`&&[`&&`,`||`].includes(t.operator)&&se(e,t)).map(t=>({linha:e.linha(t.start),trocas:[P(e,t,t.operator===`&&`?`||`:`&&`)]}))}},{tipo:`igualdade`,fase:`portoes`,conceito:`condicional`,pista:`Essa comparação não ficou ao contrário?`,achar(e){let t={"===":`!==`,"!==":`===`};return e.nos.filter(e=>e.type===`BinaryExpression`&&t[e.operator]).map(n=>({linha:e.linha(n.start),trocas:[P(e,n,t[n.operator])]}))}},{tipo:`zero-no-e`,fase:`portoes`,conceito:`condicional`,pista:`O React não desenha false, mas desenha o 0.`,achar(e){return e.nos.filter(t=>{if(t.type!==`LogicalExpression`||t.operator!==`&&`)return!1;let n=e.pai(t);if(n?.type!==`JSXExpressionContainer`||!w(e.pai(n)))return!1;let{left:r}=t;return r.type===`BinaryExpression`&&r.operator===`>`&&r.right.value===0}).map(t=>({linha:e.linha(t.start),trocas:[{inicio:t.left.left.end,fim:t.left.end,texto:``}]}))}},{tipo:`ternario-trocado`,fase:`portoes`,conceito:`condicional`,pista:`Os dois lados do ? : estão no lugar certo?`,achar(e){return e.nos.filter(e=>e.type===`ConditionalExpression`).map(t=>({linha:e.linha(t.start),trocas:[{inicio:t.consequent.start,fim:t.consequent.end,texto:e.texto(t.alternate)},{inicio:t.alternate.start,fim:t.alternate.end,texto:e.texto(t.consequent)}]}))}},{tipo:`ordem-dos-ifs`,fase:`portoes`,conceito:`condicional`,pista:`O primeiro if que der certo é o que vale.`,achar(e){let t=e=>e?.type===`IfStatement`&&!e.alternate&&e.consequent.type===`ReturnStatement`;return e.nos.filter(e=>e.type===`BlockStatement`).flatMap(n=>n.body.flatMap((r,i)=>{let a=n.body[i+1];return!t(r)||!t(a)?[]:[{linha:e.linha(r.start),trocas:[{inicio:r.start,fim:r.end,texto:e.texto(a)},{inicio:a.start,fim:a.end,texto:e.texto(r)}]}]}))}},{tipo:`map-sem-return`,fase:`ponte`,conceito:`listas`,pista:`Com chaves, a arrow function precisa de return.`,achar(e){return e.nos.filter(e=>D(e,`map`)&&e.arguments[0]?.type===`ArrowFunctionExpression`&&w(e.arguments[0].body)).map(t=>{let[n]=t.arguments,r=n.body,i=e.codigo.indexOf(`=>`,n.params[n.params.length-1]?.end??n.start)+2,a=e.codigo.indexOf(`(`,i);if(a!==-1&&a<r.start){let t=e.codigo.indexOf(`)`,r.end);return{linha:e.linha(r.start),trocas:[{inicio:a,fim:a+1,texto:`{`},{inicio:r.end,fim:t+1,texto:`;${e.codigo.slice(r.end,t)}}`}]}}return{linha:e.linha(r.start),trocas:[{inicio:r.start,fim:r.end,texto:`{ ${e.texto(r)}; }`}]}})}},{tipo:`foreach`,fase:`ponte`,conceito:`listas`,pista:`O forEach passa pela lista, mas não devolve nada pra tela.`,achar(e){return e.nos.filter(t=>D(t,`map`)&&e.pai(t)?.type===`JSXExpressionContainer`).map(t=>({linha:e.linha(t.start),trocas:[{inicio:t.callee.property.start,fim:t.callee.property.end,texto:`forEach`}]}))}},{tipo:`sort-texto`,fase:`ponte`,conceito:`listas`,pista:`Sem ajuda, o sort compara como se fosse texto.`,achar(e){return e.nos.filter(e=>D(e,`sort`)&&e.arguments.length===1).map(t=>({linha:e.linha(t.start),trocas:[{inicio:t.callee.end,fim:t.end,texto:`()`}]}))}},{tipo:`objeto-inteiro`,fase:`ponte`,conceito:`listas`,pista:`Cada item da lista é um objeto inteiro.`,achar(e){return e.nos.filter(e=>D(e,`map`)&&e.arguments[0]?.params?.[0]?.type===`Identifier`).flatMap(t=>{let[n]=t.arguments,r=n.params[0].name;return e.nos.filter(t=>t.type===`JSXExpressionContainer`&&t.start>n.start&&t.end<=n.end&&w(e.pai(t))&&t.expression.type===`MemberExpression`&&t.expression.object.name===r).map(t=>({linha:e.linha(t.start),trocas:[{inicio:t.expression.object.end,fim:t.expression.end,texto:``}]}))})}},{tipo:`deps-vazias`,fase:`porta`,conceito:`useEffect`,pista:`A lista no fim do efeito diz quando ele roda de novo.`,achar(e){return e.nos.filter(e=>e.type===`CallExpression`&&e.callee.name===`useEffect`&&e.arguments[1]?.elements?.length>0).map(t=>{let[,n]=t.arguments;return{linha:e.linha(n.start),trocas:[{inicio:n.start,fim:n.end,texto:`[]`}]}})}},{tipo:`sem-limpeza`,fase:`porta`,conceito:`useEffect`,pista:`Quem liga um intervalo precisa desligar.`,achar(e){return e.nos.filter(e=>e.type===`CallExpression`&&e.callee.name===`useEffect`&&e.arguments[0]?.body?.type===`BlockStatement`).flatMap(t=>t.arguments[0].body.body.filter(e=>e.type===`ReturnStatement`&&C(e.argument)).map(t=>({linha:e.linha(t.start),trocas:[A(e,t)]})))}},{tipo:`json-esquecido`,fase:`mensageiro`,conceito:`API`,pista:`A resposta do fetch ainda não é o dado: ela precisa virar JSON.`,achar(e){return e.nos.filter(e=>D(e,`then`)&&e.arguments[0]?.type===`ArrowFunctionExpression`&&D(e.arguments[0].body,`json`)).map(t=>({linha:e.linha(t.callee.property.start),trocas:[{inicio:t.callee.object.end,fim:t.end,texto:``}]}))}},{tipo:`dado-embrulhado`,fase:`mensageiro`,conceito:`API`,pista:`Confira no comentário o formato da resposta.`,achar(e){return j(e).filter(e=>{let[t]=e.arguments;return t?.type===`MemberExpression`&&!t.computed&&t.object.type===`Identifier`}).map(t=>({linha:e.linha(t.start),trocas:[{inicio:t.arguments[0].object.end,fim:t.arguments[0].end,texto:``}]}))}},{tipo:`sem-fim-carregando`,fase:`mensageiro`,conceito:`API`,pista:`Alguém precisa avisar que a resposta chegou.`,achar(e){return e.nos.filter(t=>t.type===`ExpressionStatement`&&t.expression.type===`CallExpression`&&t.expression.callee.type===`Identifier`&&e.estadoDoSetter(t.expression.callee.name)&&t.expression.arguments[0]?.value===!1).map(t=>({linha:e.linha(t.start),trocas:[A(e,t)]}))}},{tipo:`sem-guarda`,fase:`mensageiro`,conceito:`API`,pista:`Antes da resposta chegar, ainda não tem dado nenhum.`,achar(e){return e.nos.filter(e=>e.type===`IfStatement`&&!e.alternate&&e.consequent.type===`ReturnStatement`&&w(e.consequent.argument)&&e.test.type===`UnaryExpression`&&e.test.operator===`!`).map(t=>({linha:e.linha(t.start),trocas:[A(e,t)]}))}},{tipo:`teto`,fase:`guardiao`,conceito:`tudo junto`,pista:`Essa conta precisa de um limite.`,achar(e){return e.nos.filter(e=>(D(e,`min`)||D(e,`max`))&&e.callee.object.name===`Math`&&e.arguments.length===2).map(t=>({linha:e.linha(t.start),trocas:[{inicio:t.start,fim:t.end,texto:e.texto(t.arguments[0])}]}))}},{tipo:`maiuscula`,fase:`guardiao`,conceito:`tudo junto`,pista:`Pro includes, maiúscula e minúscula são letras diferentes.`,achar(e){return e.nos.filter(t=>{if(!D(t,`toLowerCase`)||t.arguments.length)return!1;let n=e.pai(t);return n.type===`MemberExpression`&&n.object===t&&D(e.pai(n),`includes`)||D(n,`includes`)&&n.arguments.includes(t)}).map(t=>({linha:e.linha(t.start),trocas:[{inicio:t.callee.object.end,fim:t.end,texto:``}]}))}}];function le(e,t){return[...t].sort((e,t)=>t.inicio-e.inicio).reduce((e,t)=>e.slice(0,t.inicio)+t.texto+e.slice(t.fim),e)}function ue(e,t){let n=ie(e),r=new Set,i=[];for(let a of ce)if(t.includes(a.fase))for(let t of a.achar(n)){let n=le(e,t.trocas);if(n===e||r.has(n))continue;try{ne(n)}catch{continue}r.add(n);let o=Math.min(...t.trocas.map(e=>e.inicio));i.push({tipo:a.tipo,fase:a.fase,conceito:a.conceito,pista:a.pista,linha:t.linha,posicao:o,codigo:n})}return i.sort((e,t)=>e.posicao-t.posicao||e.tipo.localeCompare(t.tipo))}var de=t(e(),1),F=n(),I=v(),fe=e=>new Promise(t=>setTimeout(t,e));function pe({Componente:e,inicial:t,controle:n}){let[r,i]=(0,de.useState)(t);return n.mudar=e=>i(t=>({...t,...e})),(0,I.jsx)(e,{...r})}var L=e=>e===`web`?`button`:`[data-rn="Pressable"]`;function me(e){let t=document.createTreeWalker(e,NodeFilter.SHOW_TEXT,{acceptNode:e=>e.parentElement.closest(`button`)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}),n=[],r=null;for(let e=t.nextNode();e;e=t.nextNode())n.length&&e.parentNode===r?n[n.length-1]+=e.textContent:e.textContent.trim()&&(n.push(e.textContent),r=e.parentNode);return n.map(e=>e.replace(/\s+/g,` `).trim()).filter(Boolean).join(` / `)}function he(e,t){return[...e.querySelectorAll(L(t))].map(e=>({texto:u(e),bloqueado:e.disabled}))}function ge(e,t,n){let r=[...e.querySelectorAll(L(t))],i=g(n);return r.find(e=>g(e.textContent)===i)??r.find(e=>g(e.textContent).includes(i))}function _e(e){return typeof e==`string`?`'${e}'`:e===null||[`number`,`boolean`,`undefined`].includes(typeof e)?String(e):typeof e==`object`&&(`nativeEvent`in e||`target`in e)?`evento`:Array.isArray(e)?`uma lista`:`um objeto`}async function ve(){for(let e=0;e<6;e++)await fe(12)}async function R(e,{modo:t,props:n={},funcoes:r=[],rotas:i={},roteiro:a=[],erros:o=[]}){let s=_(),c=y(i),l=[],u=Object.fromEntries(r.map(e=>[e,(...t)=>{l.push(`${e}(${t.map(_e).join(`, `)})`)}])),d;try{d=e({...s.ambiente,fetch:c.fetch})}catch(e){return{fotos:[{quebrou:!0,texto:``,botoes:[],chamadas:[],solto:!1}],erro:e}}let p={},h=m((0,I.jsx)(pe,{Componente:d,inicial:{...n,...u},controle:p})),g=[],v=!1,b=e=>s.avancar(e,e=>(0,F.flushSync)(e)),x=()=>h.erro??s.erro??o[0]??null,S=()=>{g.push({texto:v?``:me(h.container),botoes:v?[]:he(h.container,t),chamadas:l.splice(0),solto:!v&&t===`mobile`&&f(h.container)||!1,quebrou:!!x()})};try{S();for(let e of a){if(x())break;if(e.clicar){let n=ge(h.container,t,e.clicar);n&&h.clicar(n)}else if(e.digitar!==void 0){let t=h.container.querySelector(`input`);t&&h.digitar(t,e.digitar)}else e.esperar?b(e.esperar):e.props?(0,F.flushSync)(()=>p.mudar(e.props)):e.entregar?(c.entregar(),await ve()):e.desmontar&&(h.desmontar(),v=!0,b(3e3));S()}}finally{v||h.desmontar(),c.desligar()}return{fotos:g,erro:x()}}var z=(e,t)=>e.length===t.length&&e.every((e,n)=>g(e.texto)===g(t[n].texto)&&e.bloqueado===t[n].bloqueado);function B(e,t){for(let n=0;n<e.length;n++){let r=e[n],i=t[n]??t[t.length-1];if(r.quebrou!==i.quebrou||r.solto!==i.solto||g(r.texto)!==g(i.texto)||!z(r.botoes,i.botoes)||r.chamadas.join(`|`)!==i.chamadas.join(`|`))return{indice:n,esperada:r,obtida:i}}return null}var V=e=>e.length<2?e.join(``):`${e.slice(0,-1).join(`, `)} e ${e[e.length-1]}`,H=e=>e===1?``:` ${e} vezes`,ye=e=>e===1e3?`1 segundo`:`${e/1e3} segundos`,be=e=>e===1e3?`passa 1 segundo`:`passam ${ye(e)}`;function U(e){return typeof e==`string`?`'${e}'`:Array.isArray(e)?`[${e.map(U).join(`, `)}]`:e&&typeof e==`object`?`{ ${Object.entries(e).map(([e,t])=>`${e}: ${U(t)}`).join(`, `)} }`:String(e)}var W=(e,t)=>`\`${e}=${typeof t==`string`?`"${t}"`:`{${U(t)}}`}\``;function xe(e,t){let n=[],r=t===`web`?`clica`:`toca`;for(let t of e){let e=n[n.length-1];t.clicar?e?.clicar===t.clicar?e.vezes+=1:n.push({clicar:t.clicar,vezes:1}):t.esperar?e?.esperar?e.esperar+=t.esperar:n.push({esperar:t.esperar}):n.push(t)}return n.map((e,t)=>{let i=e=>n[t-1]?.[e]!==void 0;if(e.clicar)return i(`clicar`)?`em “${e.clicar}”${H(e.vezes)}`:`você ${r}${H(e.vezes)} em “${e.clicar}”`;if(e.esperar)return be(e.esperar);if(e.digitar!==void 0)return e.digitar?`${i(`digitar`)?`depois `:`você digita `}“${e.digitar}”`:i(`digitar`)?`depois apaga`:`você apaga a busca`;if(e.props){let t=Object.entries(e.props).map(([e,t])=>W(e,t));return i(`props`)?`depois ${V(t)}`:t.length===1?`a prop vira ${t[0]}`:`as props viram ${V(t)}`}return e.entregar?`a resposta do servidor chega`:`o componente sai da tela`})}function G({indice:e,roteiro:t,props:n,modo:r}){if(e===0){let e=Object.entries(n).filter(([,e])=>[`string`,`number`,`boolean`].includes(typeof e));return e.length?`Com ${V(e.map(([e,t])=>W(e,t)))}, assim que aparece`:`Assim que aparece`}return`Depois que ${V(xe(t.slice(0,e),r))}`}function K(e,t){let n=e.split(` `),r=t.split(` `),i=n.findIndex((e,t)=>g(e)!==g(r[t]??``));i===-1&&(i=n.length);let a=Math.max(0,i-6),o=Math.min(n.length,a+14);return`${a>0?`…`:``}${n.slice(a,o).join(` `)}${o<n.length?`…`:``}`}var q=e=>V(e.map(e=>`\`${e}\``)),Se=e=>e.map(e=>`\`${e}\``).join(` nem `),J=e=>e.texto?`“${e.texto}”`:`sem nome`;function Ce(e,t,n){let r=e.findIndex((e,n)=>!t[n]||g(e.texto)!==g(t[n].texto)||e.bloqueado!==t[n].bloqueado);if(r===-1)return n?`devia ter ${e.length} botões, mas tem ${t.length}`:`aparece um botão a mais`;let i=e[r],a=t[r];if(!a)return n?`o botão ${J(i)} devia aparecer, mas sumiu`:`o botão ${J(i)} some`;if(g(i.texto)!==g(a.texto))return n?`o botão devia se chamar ${J(i)}, mas aparece ${a.texto?`como ${J(a)}`:`sem nome`}`:`o botão ${J(i)} aparece ${a.texto?`como ${J(a)}`:`sem nome`}`;let o=e=>e.bloqueado?`bloqueado`:`liberado`;return n?`o botão ${J(i)} devia ficar ${o(i)}, mas fica ${o(a)}`:`o botão ${J(i)} fica ${o(a)}`}function Y({esperada:e,obtida:t},{comparando:n=!1}={}){if(t.quebrou&&!e.quebrou)return`a tela quebra`;if(t.solto&&!e.solto)return`tem um “${t.solto}” solto na tela, fora de um \`<Text>\``;if(g(e.texto)!==g(t.texto)){let r=t.texto?`“${K(t.texto,e.texto)}”`:null;return n?`a tela devia mostrar ${e.texto?`“${K(e.texto,t.texto)}”`:`nada`}, mas ${r?`mostra ${r}`:`fica em branco`}`:r?`a tela mostra ${r}`:`a tela fica em branco`}return z(e.botoes,t.botoes)?n?e.chamadas.length?t.chamadas.length?`o código devia chamar ${q(e.chamadas)}, mas chama ${q(t.chamadas)}`:`o código devia chamar ${q(e.chamadas)}, mas não chama nada`:`o código não devia chamar nada, mas chama ${q(t.chamadas)}`:t.chamadas.length?`o código chama ${q(t.chamadas)}`:`o código não chama ${Se(e.chamadas)}`:Ce(e.botoes,t.botoes,n)}var we=[[/<(div|ul|ol)\b/g,`<View`],[/<\/(div|ul|ol)>/g,`</View>`],[/<(p|h2|span|li)\b/g,`<Text`],[/<\/(p|h2|span|li)>/g,`</Text>`]];function Te(e,t){let n=0,r=null;for(let i=t;i<e.length;i++){let t=e[i];if(r)t===r&&(r=null);else if(`'"\``.includes(t))r=t;else if(t===`{`)n+=1;else if(t===`}`)--n;else if(t===`>`&&n===0)return i}return-1}function Ee(e){let t=[],n=!1;for(let r of e){let e=/^(\s*)(return )?<button\b/.exec(r);if(e){let[i,a,o]=e,s=Te(r,i.length),c=r.slice(i.length,s),l=/^(.*)<\/button>(;?)$/.exec(r.slice(s+1));if(l){let[,e,n]=l,r=o?`${a}  `:a;o&&t.push(`${a}return (`),t.push(`${r}<Pressable${c}>`,`${r}  <Text>${e}</Text>`,`${r}</Pressable>`),o&&t.push(`${a})${n}`)}else t.push(`${a}${o??``}<Pressable${c}>`),n=!0;continue}let i=/^(\s*)<\/button>$/.exec(r);if(i)t.push(`${i[1]}</Pressable>`),n=!1;else if(n&&!/^\s*[<{]/.test(r)){let[,e,n]=/^(\s*)(.*)$/.exec(r);t.push(`${e}<Text>${n}</Text>`)}else t.push(r)}return t}function De(e){let t=Ee(e.split(`
`)).join(`
`);t=t.replace(/<input value=\{(\w+)\} onChange=\{\(e\) => (\w+)\(e\.target\.value\)\}/g,`<TextInput value={$1} onChangeText={$2}`);for(let[e,n]of we)t=t.replace(e,n);t=t.replace(/\bonClick\b/g,`onPress`);let n=`import { ${[`Pressable`,`Text`,`TextInput`,`View`].filter(e=>RegExp(`<${e}\\b`).test(t)).join(`, `)} } from 'react-native';`,r=/^import .* from 'react';\n/.exec(t);return r?t.replace(r[0],`${r[0]}${n}\n`):`${n}\n\n${t}`}var X=e=>e.map(e=>`'${e}'`).join(`, `),Oe=[{id:`estalagem`,fase:`placa`,componente:`Estalagem`,arquivo:`Estalagem.jsx`,variaveis:{estalagem:[`Caneco de Ferro`,`Chaleira Torta`,`Grifo Cansado`,`Lua de Queijo`,`Ferradura Velha`],sopa:[`sopa de cebola`,`caldo de nabo`,`sopa de feijão`,`creme de abóbora`,`caldo de peixe`],quarto:[4,6,9,15],recado:[`o quarto 3 é assombrado`,`café só até as nove`,`não dê comida pro grifo`,`cama de palha, sem reclamar`]},sobre:e=>`O letreiro da estalagem ${e.estalagem} mostra o nome dela em maiúsculas, a sopa do dia e o preço do quarto.`,codigo:e=>`const estalagem = '${e.estalagem}';
const sopa = '${e.sopa}';

export function Estalagem() {
  return (
    <div>
      <h2>{estalagem.toUpperCase()}</h2>
      {/* ${e.recado} */}
      <p>Sopa do dia: {sopa}</p>
      <p>Quarto: ${e.quarto} moedas por noite</p>
    </div>
  );
}
`},{id:`procurado`,fase:`placa`,componente:`Procurado`,arquivo:`Procurado.jsx`,variaveis:{vilao:[[`Rato Rei`,`o ladrão de queijo`],[`Lodo Verde`,`a gosma que anda`],[`Bruxa Nena`,`a dona do caldeirão`],[`Barão Sombra`,`o que some no escuro`]],recompensa:[150,300,500,1e3],recado:[`vivo, de preferência`,`cuidado: ele morde`,`visto pela última vez na cozinha`,`não aceite doces dele`]},sobre:e=>`O cartaz mostra PROCURADO em maiúsculas, quem é ${e.vilao[0]} e quanto vale a recompensa.`,codigo:e=>`const vilao = '${e.vilao[0]}';
const recompensa = ${e.recompensa};

export function Procurado() {
  const titulo = 'procurado';

  return (
    <div>
      <h2>{titulo.toUpperCase()}</h2>
      <p>{vilao}, ${e.vilao[1]}</p>
      {/* ${e.recado} */}
      <p>Recompensa: {recompensa} moedas</p>
    </div>
  );
}
`},{id:`alquimista`,fase:`crachas`,componente:`Alquimista`,arquivo:`Alquimista.jsx`,variaveis:{frasco:[[`o`,`Tônico de urtiga`],[`a`,`Essência de vagalume`],[`o`,`Licor de raiz`],[`a`,`Gota de orvalho`]],vida:[5,7,9,12],cura:[3,4,6,8],rotulo:[`Tomar em jejum.`,`Cheira a meia velha.`,`Pode deixar a língua azul.`,`Não dê pro gato.`]},sobre:e=>`A bancada do alquimista mostra ${e.frasco[0]} ${e.frasco[1]}: quem tem ${e.vida} de vida fica com ${e.vida+e.cura} depois de beber, e embaixo vai o rótulo.`,codigo:e=>`function Frasco({ nome, cura, children }) {
  const vida = ${e.vida};

  return (
    <div>
      <h2>{nome}</h2>
      <p>Vida depois de beber: {vida + cura}</p>
      {children}
    </div>
  );
}

export function Alquimista() {
  return (
    <Frasco nome="${e.frasco[1]}" cura={${e.cura}}>
      <p>${e.rotulo}</p>
    </Frasco>
  );
}
`},{id:`calabouco`,fase:`crachas`,componente:`Calabouco`,arquivo:`Calabouco.jsx`,variaveis:{presos:[[`Gigante`,`Menestrel`],[`Bruxo`,`Ferreiro`],[`Centauro`,`Padeiro`],[`Vampiro`,`Jardineiro`]]},sobre:e=>`O calabouço mostra cada preso e se ele está trancado. O ${e.presos[0]} continua preso; o ${e.presos[1]} já foi solto.`,codigo:e=>`function Grade({ preso, trancada }) {
  return <p>{preso}: {trancada ? 'trancado' : 'livre'}</p>;
}

export function Calabouco() {
  return (
    <div>
      <Grade preso="${e.presos[0]}" trancada={true} />
      <Grade preso="${e.presos[1]}" trancada={false} />
    </div>
  );
}
`},{id:`catapulta`,fase:`alavanca`,componente:`Catapulta`,arquivo:`Catapulta.jsx`,variaveis:{municao:[[`pedra`,`fogo`],[`repolho`,`abóbora`],[`lama`,`gelo`],[`sapato velho`,`balde de água`]]},funcoes:[`disparar`],sobre:e=>`Cada botão da catapulta chama o disparar com o que vai ser lançado: '${e.municao[0]}' ou '${e.municao[1]}'.`,codigo:e=>`export function Catapulta({ disparar }) {
  return (
    <div>
      <button onClick={() => disparar('${e.municao[0]}')}>Lançar ${e.municao[0]}</button>
      <button onClick={() => disparar('${e.municao[1]}')}>Lançar ${e.municao[1]}</button>
    </div>
  );
}
`,roteiro:e=>[{clicar:`Lançar ${e.municao[0]}`},{clicar:`Lançar ${e.municao[1]}`}]},{id:`elevador`,fase:`alavanca`,componente:`Elevador`,arquivo:`Elevador.jsx`,variaveis:{destino:[`Subir pra torre`,`Descer pro porão`,`Ir pro sótão`]},funcoes:[`fecharGrade`,`mover`],sobre:e=>`O botão “${e.destino}” do elevador faz duas coisas: chama o fecharGrade e depois o mover.`,codigo:e=>`function BotaoDeLatao({ texto, onClick }) {
  return <button onClick={onClick}>{texto}</button>;
}

export function Elevador({ fecharGrade, mover }) {
  function partir() {
    fecharGrade();
    mover();
  }

  return <BotaoDeLatao texto="${e.destino}" onClick={partir} />;
}
`,roteiro:e=>[{clicar:e.destino}]},{id:`tesouraria`,fase:`tocha`,componente:`Tesouraria`,arquivo:`Tesouraria.jsx`,variaveis:{saca:[5,10,25,50]},sobre:e=>`Cada carroça traz duas sacas de ${e.saca} moedas: descarregar uma carroça soma ${e.saca*2} no cofre.`,codigo:e=>`import { useState } from 'react';

export function Tesouraria() {
  const [moedas, setMoedas] = useState(0);

  function descarregar() {
    // uma saca e depois a outra
    setMoedas((atual) => atual + ${e.saca});
    setMoedas((atual) => atual + ${e.saca});
  }

  return (
    <div>
      <p>No cofre: {moedas} moedas</p>
      <button onClick={descarregar}>Descarregar carroça</button>
    </div>
  );
}
`,roteiro:()=>[{clicar:`Descarregar carroça`},{clicar:`Descarregar carroça`}]},{id:`diario`,fase:`tocha`,componente:`Diario`,arquivo:`Diario.jsx`,variaveis:{heroina:[[`Lia`,`maga`],[`Bia`,`arqueira`],[`Nina`,`ladina`],[`Malu`,`bárbara`],[`Duda`,`druida`]]},sobre:e=>`O diário da ${e.heroina[0]} ganha experiência sem perder o resto, e o botão Meditar liga e desliga a meditação.`,codigo:e=>`import { useState } from 'react';

export function Diario() {
  const [heroi, setHeroi] = useState({ nome: '${e.heroina[0]}', classe: '${e.heroina[1]}', experiencia: 0 });
  const [meditando, setMeditando] = useState(false);

  return (
    <div>
      <p>{heroi.nome}, a {heroi.classe}: {heroi.experiencia} de experiência</p>
      <p>{meditando ? 'Meditando em silêncio' : 'Pronta pra aventura'}</p>
      <button onClick={() => setHeroi({ ...heroi, experiencia: heroi.experiencia + 10 })}>Treinar</button>
      <button onClick={() => setMeditando(!meditando)}>Meditar</button>
    </div>
  );
}
`,roteiro:()=>[{clicar:`Treinar`},{clicar:`Meditar`},{clicar:`Meditar`},{clicar:`Treinar`}]},{id:`alforje`,fase:`tocha`,componente:`Alforje`,arquivo:`Alforje.jsx`,variaveis:{itens:[[[`ferradura`],`cenoura`,`escova`],[[`corda`,`apito`],`lampião`,`cobertor`],[[`maçã`],`sela`,`balde`],[[`sino`],`pente`,`ferradura`]]},sobre:()=>`Cada botão guarda um item no fim do alforje do cavalo, sem tirar o que já estava nele.`,codigo:e=>`import { useState } from 'react';

export function Alforje() {
  const [itens, setItens] = useState([${X(e.itens[0])}]);

  function guardar(item) {
    setItens([...itens, item]);
  }

  return (
    <div>
      <p>No alforje: {itens.join(', ')}</p>
      <button onClick={() => guardar('${e.itens[1]}')}>Guardar ${e.itens[1]}</button>
      <button onClick={() => guardar('${e.itens[2]}')}>Guardar ${e.itens[2]}</button>
    </div>
  );
}
`,roteiro:e=>[{clicar:`Guardar ${e.itens[1]}`},{clicar:`Guardar ${e.itens[2]}`}]},{id:`medalha`,fase:`portoes`,componente:`Medalha`,arquivo:`Medalha.jsx`,variaveis:{pontos:[[50,200],[30,100],[100,300],[80,250]],nome:[`Grimbaldo`,`Tom`,`Rui`,`Otto`,`Caio`]},props:e=>({nome:e.nome,pontos:e.pontos[1]+110}),sobre:e=>`A medalha do torneio sai pelos pontos: ouro a partir de ${e.pontos[1]}, prata a partir de ${e.pontos[0]} e bronze antes disso.`,codigo:e=>`function premio(pontos) {
  if (pontos >= ${e.pontos[1]}) return 'ouro';
  if (pontos >= ${e.pontos[0]}) return 'prata';
  return 'bronze';
}

export function Medalha({ nome, pontos }) {
  return <p>{nome} ganhou {premio(pontos)}</p>;
}
`,roteiro:e=>[{props:{pontos:e.pontos[1]}},{props:{pontos:e.pontos[0]+20}},{props:{pontos:e.pontos[0]}},{props:{pontos:e.pontos[0]-1}}]},{id:`cofrinho`,fase:`portoes`,componente:`Cofrinho`,arquivo:`Cofrinho.jsx`,variaveis:{dona:[`Nina`,`Bia`,`Duda`,`Malu`],arco:[30,50,80,120]},props:()=>({moedas:0}),sobre:e=>`O cofrinho da ${e.dona} só mostra a linha das moedas quando tem alguma, e avisa quando já dá pra comprar o arco de ${e.arco}.`,codigo:e=>`export function Cofrinho({ moedas }) {
  return (
    <div>
      <p>Cofrinho da ${e.dona}</p>
      {moedas > 0 && <p>Moedas: {moedas}</p>}
      <p>{moedas >= ${e.arco} ? 'Dá pra comprar o arco!' : 'Ainda não dá pro arco.'}</p>
    </div>
  );
}
`,roteiro:e=>[{props:{moedas:e.arco-1}},{props:{moedas:e.arco}},{props:{moedas:e.arco+15}}]},{id:`teleferico`,fase:`portoes`,componente:`Teleferico`,arquivo:`Teleferico.jsx`,variaveis:{limite:[80,100,120,150]},props:e=>({peso:e.limite,nevasca:!1}),sobre:e=>`O teleférico aguenta até ${e.limite} quilos, e com nevasca ele não sai.`,codigo:e=>`export function Teleferico({ peso, nevasca }) {
  const pode = peso <= ${e.limite} && !nevasca;

  return (
    <div>
      <p>Carga: {peso} quilos</p>
      <p>{pode ? 'Pode subir a montanha' : 'Hoje não sai do lugar'}</p>
    </div>
  );
}
`,roteiro:e=>[{props:{peso:e.limite+1}},{props:{peso:e.limite-30,nevasca:!0}},{props:{nevasca:!1}}]},{id:`bestiario`,fase:`ponte`,componente:`Bestiario`,arquivo:`Bestiario.jsx`,variaveis:{monstros:[[[`Morcego`,1],[`Slime`,3],[`Harpia`,5],[`Hidra`,8]],[[`Rato de esgoto`,1],[`Lagarto`,4],[`Basilisco`,6],[`Quimera`,9]],[[`Coruja sombria`,2],[`Javali`,5],[`Troll das pedras`,7],[`Serpente marinha`,10]]]},props:e=>({nivel:e.monstros[1][1]}),sobre:()=>`O bestiário lista só os monstros que o nível do caçador já pode enfrentar.`,codigo:e=>`const MONSTROS = [
${e.monstros.map(([e,t])=>`  { nome: '${e}', nivel: ${t} },`).join(`
`)}
];

export function Bestiario({ nivel }) {
  const liberados = MONSTROS.filter((monstro) => monstro.nivel <= nivel);

  return (
    <div>
      <p>Monstros até o nível {nivel}:</p>
      <ul>
        {liberados.map((monstro) => (
          <li key={monstro.nome}>{monstro.nome}</li>
        ))}
      </ul>
    </div>
  );
}
`,roteiro:e=>[{props:{nivel:e.monstros[3][1]}},{props:{nivel:e.monstros[2][1]}}]},{id:`torneio`,fase:`ponte`,componente:`Torneio`,arquivo:`Torneio.jsx`,variaveis:{distancias:[[[95,120,8],[300,45,1e3,7]],[[61,9,150],[12,105,3,47]],[[200,35,4],[88,1e3,9,130]]]},props:e=>({distancias:e.distancias[0]}),sobre:()=>`O placar do torneio de arco vai da flecha mais perto do alvo pra mais longe.`,codigo:()=>`export function Torneio({ distancias }) {
  const ordem = [...distancias].sort((a, b) => a - b);

  return (
    <ol>
      {ordem.map((distancia) => (
        <li key={distancia}>{distancia} cm do alvo</li>
      ))}
    </ol>
  );
}
`,roteiro:e=>[{props:{distancias:e.distancias[1]}}]},{id:`sentinela`,fase:`ponte`,componente:`Sentinela`,arquivo:`Sentinela.jsx`,variaveis:{visitantes:[[[`Mercador`,2],[`Encapuzado`,3],[`Mago errante`,5]],[[`Bardo`,1],[`Ladra`,3],[`Gigante`,6]],[[`Peregrino`,2],[`Caçador`,4],[`Bruxa`,3]]]},props:e=>({visitantes:e.visitantes.map(([e,t],n)=>({id:n+1,nome:e,suspeita:t}))}),sobre:()=>`A sentinela do portão conta quantos visitantes têm suspeita 3 ou mais e lista o nome de todos.`,codigo:()=>`export function Sentinela({ visitantes }) {
  const suspeitos = visitantes.filter((visitante) => visitante.suspeita >= 3);

  return (
    <div>
      <p>Suspeitos no portão: {suspeitos.length}</p>
      <ul>
        {visitantes.map((visitante) => (
          <li key={visitante.id}>{visitante.nome}</li>
        ))}
      </ul>
    </div>
  );
}
`,roteiro:e=>[{props:{visitantes:[{id:9,nome:e.visitantes[0][0],suspeita:3}]}}]},{id:`ritual`,fase:`porta`,componente:`Ritual`,arquivo:`Ritual.jsx`,variaveis:{ritual:[`do eclipse`,`da lua cheia`,`das sete velas`,`do sapo dourado`]},funcoes:[`tique`],sobre:e=>`O ritual ${e.ritual} conta os segundos e chama o tique a cada segundo, até sair da tela.`,codigo:e=>`import { useEffect, useState } from 'react';

export function Ritual({ tique }) {
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSegundos((s) => s + 1);
      tique();
    }, 1000);
    return () => clearInterval(id);
  }, [tique]);

  return <p>Ritual ${e.ritual}: {segundos}s</p>;
}
`,roteiro:()=>[{esperar:1e3},{esperar:2e3},{desmontar:!0}]},{id:`farol`,fase:`porta`,componente:`Farol`,arquivo:`Farol.jsx`,variaveis:{direcoes:[[`norte`,`sul`],[`leste`,`oeste`],[`porto`,`recife`],[`cais`,`mar aberto`]]},funcoes:[`sinalizar`],props:e=>({direcao:e.direcoes[0]}),sobre:()=>`O farol chama o sinalizar com a direção pra onde a luz aponta, uma vez por segundo.`,codigo:()=>`import { useEffect } from 'react';

export function Farol({ direcao, sinalizar }) {
  useEffect(() => {
    const id = setInterval(() => sinalizar(direcao), 1000);
    return () => clearInterval(id);
  }, [direcao, sinalizar]);

  return <p>Luz apontando pro {direcao}</p>;
}
`,roteiro:e=>[{esperar:1e3},{props:{direcao:e.direcoes[1]}},{esperar:2e3},{desmontar:!0}]},{id:`caldeirao`,fase:`porta`,componente:`Caldeirao`,arquivo:`Caldeirao.jsx`,variaveis:{inicio:[3,4,5]},funcoes:[`servir`],sobre:e=>`O caldeirão conta de ${e.inicio} até 0, um número por segundo; no 0 a sopa fica pronta e ele chama o servir.`,codigo:e=>`import { useEffect, useState } from 'react';

export function Caldeirao({ servir }) {
  const [falta, setFalta] = useState(${e.inicio});

  useEffect(() => {
    if (falta === 0) {
      servir();
      return;
    }
    const id = setTimeout(() => setFalta(falta - 1), 1000);
    return () => clearTimeout(id);
  }, [falta, servir]);

  if (falta === 0) return <p>A sopa está pronta!</p>;
  return <p>Ferve em {falta}...</p>;
}
`,roteiro:e=>[{esperar:1e3},{esperar:(e.inicio-1)*1e3},{esperar:2e3}]},{id:`pombo`,fase:`mensageiro`,componente:`PomboCorreio`,arquivo:`PomboCorreio.jsx`,variaveis:{recado:[[`Lia`,`o portão leste está aberto`],[`Tom`,`traga mais queijo`],[`Bia`,`vi um dragão no telhado`],[`Rui`,`a reunião é ao meio-dia`]]},rotas:e=>({"/api/recado":{de:e.recado[0],texto:e.recado[1]}}),sobre:()=>`O pombo-correio busca o recado no servidor e mostra quem mandou e o que diz.`,codigo:()=>`import { useEffect, useState } from 'react';

export function PomboCorreio() {
  const [recado, setRecado] = useState(null);

  useEffect(() => {
    fetch('/api/recado')
      .then((resposta) => resposta.json())
      .then((dados) => setRecado(dados));
  }, []);

  if (!recado) return <p>Esperando o pombo...</p>;
  return <p>{recado.de} mandou: {recado.texto}</p>;
}
`,roteiro:()=>[{entregar:!0}]},{id:`leilao`,fase:`mensageiro`,componente:`Leilao`,arquivo:`Leilao.jsx`,variaveis:{itens:[[`Coroa amassada`,`Bota de sete léguas`],[`Lança torta`,`Mapa rasgado`,`Ovo de grifo`],[`Harpa velha`,`Capa de chuva`]]},rotas:e=>({"/api/leilao":{total:e.itens.length,itens:e.itens.map((e,t)=>({id:t+1,nome:e}))}}),sobre:()=>`O leilão busca os itens no servidor e mostra o nome de cada um quando a lista chega.`,codigo:()=>`import { useEffect, useState } from 'react';

export function Leilao() {
  const [itens, setItens] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    // o servidor responde: { total, itens: [{ id, nome }] }
    fetch('/api/leilao')
      .then((resposta) => resposta.json())
      .then((dados) => {
        setItens(dados.itens);
        setCarregando(false);
      });
  }, []);

  if (carregando) return <p>Abrindo o leilão...</p>;
  return (
    <ul>
      {itens.map((item) => (
        <li key={item.id}>{item.nome}</li>
      ))}
    </ul>
  );
}
`,roteiro:()=>[{entregar:!0}]},{id:`forja`,fase:`guardiao`,componente:`Forja`,arquivo:`Forja.jsx`,variaveis:{maximo:[100,120,150],calor:[20,25,30,40]},sobre:e=>`A forja esquenta a espada ${e.calor} graus por vez, mas nunca passa de ${e.maximo}, senão o aço racha. No máximo, o botão Esquentar fica bloqueado.`,codigo:e=>`import { useState } from 'react';

const MAXIMO = ${e.maximo};

export function Forja() {
  const [graus, setGraus] = useState(${e.maximo-e.calor-10});
  const noLimite = graus >= MAXIMO;

  return (
    <div>
      <p>Espada a {graus} de {MAXIMO} graus</p>
      <button onClick={() => setGraus(Math.min(graus + ${e.calor}, MAXIMO))} disabled={noLimite}>
        Esquentar
      </button>
      <button onClick={() => setGraus(graus - 20)}>Esfriar</button>
    </div>
  );
}
`,roteiro:()=>[{clicar:`Esquentar`},{clicar:`Esquentar`},{clicar:`Esfriar`},{clicar:`Esquentar`}]},{id:`tabuleiro`,fase:`guardiao`,componente:`Tabuleiro`,arquivo:`Tabuleiro.jsx`,variaveis:{rival:[`goblin`,`fantasma`,`esqueleto`,`gnomo`]},sobre:e=>`No jogo de tabuleiro, você só joga o dado na sua vez, e o botão do ${e.rival} só serve na vez dele.`,codigo:e=>`import { useState } from 'react';

export function Tabuleiro() {
  const [vez, setVez] = useState('voce');
  const [casas, setCasas] = useState(0);

  function jogarDado() {
    setCasas(casas + 3);
    setVez('rival');
  }

  return (
    <div>
      <p>Casas andadas: {casas}</p>
      <p>{vez === 'voce' ? 'Sua vez' : 'Vez do ${e.rival}'}</p>
      <button onClick={jogarDado} disabled={vez !== 'voce'}>Jogar dado</button>
      <button onClick={() => setVez('voce')} disabled={vez === 'voce'}>O ${e.rival} já jogou</button>
    </div>
  );
}
`,roteiro:e=>[{clicar:`Jogar dado`},{clicar:`Jogar dado`},{clicar:`O ${e.rival} já jogou`},{clicar:`Jogar dado`}]},{id:`biblioteca`,fase:`guardiao`,componente:`Biblioteca`,arquivo:`Biblioteca.jsx`,variaveis:{livros:[[[`O Dragão Azul`,`Receitas de Ogro`,`O Dragão Velho`,`Mapas Antigos`],`dragão`,`MAPAS`],[[`Feitiços Fáceis`,`Lendas do Mar`,`Feitiços Proibidos`,`Diário do Rei`],`feitiços`,`DIÁRIO`],[[`Ervas e Venenos`,`Canções de Taverna`,`Ervas da Montanha`,`Astronomia`],`ervas`,`ASTRO`]]},sobre:()=>`A busca da biblioteca acha o livro do jeito que a pessoa digitar, com maiúscula ou não.`,codigo:e=>`import { useState } from 'react';

const LIVROS = [${X(e.livros[0])}];

export function Biblioteca() {
  const [busca, setBusca] = useState('');
  const achados = LIVROS.filter((livro) => livro.toLowerCase().includes(busca.toLowerCase()));

  return (
    <div>
      <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Procurar livro" />
      <p>Achados: {achados.length}</p>
      {achados.map((livro) => (
        <p key={livro}>{livro}</p>
      ))}
    </div>
  );
}
`,roteiro:e=>[{digitar:e.livros[1]},{digitar:e.livros[2]},{digitar:``}]}];function Z(e){let t=0x811c9dc5;for(let n of e)t=Math.imul(t^n.charCodeAt(0),16777619);return t>>>0}function ke(e,t){let n=i(Z(`${t}|${e.id}`));return Object.fromEntries(Object.entries(e.variaveis??{}).map(([e,t])=>[e,t[Math.floor(n()*t.length)]]))}function Ae(e,t,n){let r=e.codigo(t);return{codigo:n===`web`?r:De(r),props:e.props?.(t)??{},funcoes:e.funcoes??[],rotas:e.rotas?.(t)??{},roteiro:e.roteiro?.(t)??[]}}var je=e=>Oe.filter(t=>e.includes(t.fase));function Me(e,t){let n=new Set,r=[];for(let i=0;r.length<e.length&&i<e.length*3;i++){let a=l(t,i),o=h(e,a);n.has(o.id)||(n.add(o.id),r.push({peca:o,ciclo:Math.floor(p(t)/e.length)}))}return r}function Ne({peca:e,valores:t,cena:n,mutacao:r,diferenca:i,original:c,dia:l,modo:u}){let d=`${G({indice:i.indice,roteiro:n.roteiro,props:n.props,modo:u})}, ${Y(i)}.`,f=r.codigo.split(`
`),p=f[r.linha-1]?.trim(),m=!!p&&f.filter(e=>e.trim()===p).length===1,h=Object.fromEntries(n.funcoes.map(e=>[e,()=>{}]));return{id:`gerado-${l}-${e.id}`,gerado:!0,fase:e.fase,conceito:r.conceito,tipo:r.tipo,peca:e.id,componente:e.componente,arquivo:e.arquivo,marca:m?p:void 0,linha:r.linha,pista:r.pista,missao:`${e.sobre(t)} ${d}`,codigo:{[u]:r.codigo},original:n.codigo,props:{...n.props,...h},rotas:n.rotas,async testar({montar:e,modo:t,traduzir:r}){let i=await R(e,{...n,modo:t}),l=B(c.fotos,i.fotos);if(!l)return o(`Consertado!`);let u=G({indice:l.indice,roteiro:n.roteiro,props:n.props,modo:t});return l.obtida.quebrou&&i.erro?a(`${u}, a tela quebra. ${r(i.erro)}`):s(`Ainda não. ${u}, ${Y(l,{comparando:!0})}.`)}}}async function Pe({peca:e,ciclo:t},n,r,i,a){let o=ke(e,n),s=Ae(e,o,r),l=t=>{let n=[];return R(i=>{let o=a(t,r,new Set,{ambiente:i,aoErroEmEvento:e=>n.push(e)}),{Componente:s,problema:l}=c(o,e.componente);if(!s)throw Error(l);return s},{...s,modo:r,erros:n})},u=await l(s.codigo);if(u.erro)return null;let f=ue(s.codigo,i);if(!f.length)return null;let p=[];for(let t of d(f,Z(`${e.id}|${r}`))){let e=await l(t.codigo),n=B(u.fotos,e.fotos);n&&p.push({mutacao:t,diferenca:n})}if(!p.length)return null;let m=({mutacao:t})=>t.fase===`placa`&&e.fase!==`placa`,h=p.filter(e=>!m(e)),g=h.length?h:p,_=[...new Set(g.map(({mutacao:e})=>e.tipo))],v=_[t%_.length],y=g.filter(({mutacao:e})=>e.tipo===v),{mutacao:b,diferenca:x}=y[Math.floor(t/_.length)%y.length];return Ne({peca:e,valores:o,cena:s,mutacao:b,diferenca:x,original:u,dia:n,modo:r})}async function Fe(e,t,n){let i=je(n);if(!i.length)return null;let{executar:a}=await r();for(let r of Me(i,e)){let i=await Pe(r,e,t,n,a);if(i)return i}return null}var Q=new Map,$=Promise.resolve();function Ie(e,t,n){let r=`${e}|${t}|${[...n].sort().join(`,`)}`;if(!Q.has(r)){let i=$.then(()=>Fe(e,t,n));$=i.catch(()=>{}),Q.set(r,i.catch(e=>{throw Q.delete(r),e}))}return Q.get(r)}export{Ie as gerarBugDoDia};