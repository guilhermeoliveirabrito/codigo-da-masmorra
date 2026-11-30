// O gerador do bug do dia, na parte que dá pra conferir sem navegador: as peças se lêem
// nos dois modos com qualquer valor sorteado, todas têm jeitos de quebrar com os
// conceitos da fase delas, e o rodízio de peças não repete dois dias seguidos.
// (Que cada bug gerado quebra mesmo e que o código certo passa, quem confere é o
// testes/gerador/conferir-dias.cjs, que roda num navegador.)
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { somarDias } from '../src/caca/doDia.js';
import { paraCelular } from '../src/caca/gerador/celular.js';
import { OPERADORES, lerCodigo, listarMutacoes } from '../src/caca/gerador/mutar.js';
import { PECAS } from '../src/caca/gerador/pecas.js';
import { montarPeca, pecasDoDia, pecasLiberadas, sortearValores } from '../src/caca/gerador/sorteio.js';
import { FASES } from './catalogo.js';

const fasesAte = (fase) => FASES.slice(0, FASES.indexOf(fase) + 1);
const TAG_DO_HTML = /<\/?(div|p|h2|span|ul|ol|li|button|input)\b/;

// cada valor de cada variável aparece pelo menos uma vez (os outros ficam no primeiro)
function variacoes(peca) {
  const primeiros = Object.fromEntries(Object.entries(peca.variaveis ?? {}).map(([nome, opcoes]) => [nome, opcoes[0]]));
  const lista = [primeiros];
  for (const [nome, opcoes] of Object.entries(peca.variaveis ?? {})) {
    for (const opcao of opcoes.slice(1)) lista.push({ ...primeiros, [nome]: opcao });
  }
  return lista;
}

describe('peças do gerador', () => {
  test('cada peça tem id próprio e é de uma fase da trilha', () => {
    assert.equal(new Set(PECAS.map((peca) => peca.id)).size, PECAS.length);
    for (const peca of PECAS) assert.ok(FASES.includes(peca.fase), `${peca.id}: fase ${peca.fase}`);
  });

  test('o código se lê nos dois modos, com qualquer valor sorteado', () => {
    for (const peca of PECAS) {
      for (const valores of variacoes(peca)) {
        const web = peca.codigo(valores);
        const celular = paraCelular(web);
        assert.doesNotThrow(() => lerCodigo(web), `${peca.id} (web) não se lê`);
        assert.doesNotThrow(() => lerCodigo(celular), `${peca.id} (celular) não se lê`);
        assert.ok(!web.includes('react-native'), `${peca.id}: web importando react-native`);
        assert.ok(celular.includes("from 'react-native'"), `${peca.id}: celular sem o import`);
        assert.ok(!TAG_DO_HTML.test(celular), `${peca.id}: sobrou tag do HTML no celular`);
      }
    }
  });

  test('toda peça tem pelo menos 3 jeitos de quebrar só com o que a fase dela ensina', () => {
    for (const peca of PECAS) {
      for (const modo of ['web', 'mobile']) {
        const { codigo } = montarPeca(peca, sortearValores(peca, '2026-12-01'), modo);
        const jeitos = listarMutacoes(codigo, fasesAte(peca.fase));
        assert.ok(jeitos.length >= 3, `${peca.id} (${modo}) só tem ${jeitos.length}`);
      }
    }
  });

  test('todo código quebrado ainda se lê e é diferente do certo', () => {
    for (const peca of PECAS) {
      for (const modo of ['web', 'mobile']) {
        const { codigo } = montarPeca(peca, sortearValores(peca, '2026-12-01'), modo);
        for (const jeito of listarMutacoes(codigo, FASES)) {
          assert.notEqual(jeito.codigo, codigo);
          assert.doesNotThrow(() => lerCodigo(jeito.codigo), `${peca.id} ${jeito.tipo}`);
          assert.ok(jeito.linha >= 1 && jeito.linha <= jeito.codigo.split('\n').length, `${peca.id} ${jeito.tipo}: linha ${jeito.linha}`);
        }
      }
    }
  });

  test('cada jeito de quebrar é de uma fase da trilha e tem pista', () => {
    for (const operador of OPERADORES) {
      assert.ok(FASES.includes(operador.fase), operador.tipo);
      assert.ok(operador.pista && operador.conceito, operador.tipo);
    }
  });
});

describe('sorteio do dia', () => {
  test('a mesma data sorteia os mesmos valores, sempre entre as opções', () => {
    for (const peca of PECAS) {
      for (let n = 0; n < 60; n++) {
        const dia = somarDias('2026-12-01', n);
        const valores = sortearValores(peca, dia);
        assert.deepEqual(valores, sortearValores(peca, dia));
        for (const [nome, valor] of Object.entries(valores)) assert.ok(peca.variaveis[nome].includes(valor), `${peca.id}.${nome}`);
      }
    }
  });

  test('a peça do dia nunca repete dois dias seguidos e todas aparecem em cada volta', () => {
    for (let quantas = 1; quantas <= FASES.length; quantas++) {
      const liberadas = pecasLiberadas(FASES.slice(0, quantas));
      assert.ok(liberadas.length >= 2, `com ${quantas} fases só tem ${liberadas.length} peça`);
      let anterior = null;
      let vistas = new Set();
      for (let n = 0; n < 365; n++) {
        const { peca } = pecasDoDia(liberadas, somarDias('2026-01-01', n))[0];
        assert.notEqual(peca.id, anterior, `com ${quantas} fases, repetiu ${peca.id} no dia ${n}`);
        anterior = peca.id;
        vistas.add(peca.id);
        if ((n + 1) % liberadas.length === 0) {
          assert.equal(vistas.size, liberadas.length, `com ${quantas} fases, faltou peça na volta`);
          vistas = new Set();
        }
      }
    }
  });

  test('se a peça do dia falhar, as outras vêm na fila, sem repetir', () => {
    const liberadas = pecasLiberadas(FASES);
    const fila = pecasDoDia(liberadas, '2026-12-25');
    assert.equal(fila.length, liberadas.length);
    assert.equal(new Set(fila.map(({ peca }) => peca.id)).size, liberadas.length);
  });
});
