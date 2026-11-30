// Testes do sorteio do bug do dia. Rodam com: node --test testes/bug-do-dia.test.js
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { bugDoDia, diaDaSemana, ontemDe, sequenciaAtual, somarDias, ultimosDias } from '../src/caca/doDia.js';
import { BUGS, FASES, liberadosAte } from './catalogo.js';

const lista = (tamanho) => Array.from({ length: tamanho }, (_, i) => ({ id: `bug-${String(i).padStart(2, '0')}` }));
const COMECO = '2026-01-01';

describe('catálogo', () => {
  test('acha todos os bugs do bugs.jsx', () => {
    assert.ok(BUGS.length >= 30, `achei só ${BUGS.length} bugs`);
    assert.equal(new Set(BUGS.map((bug) => bug.id)).size, BUGS.length, 'tem id repetido');
  });

  test('toda fase da trilha libera pelo menos três bugs', () => {
    assert.equal(FASES.length, 10);
    for (const fase of FASES) {
      const daFase = BUGS.filter((bug) => bug.fase === fase).length;
      assert.ok(daFase >= 3, `${fase} só tem ${daFase}`);
    }
  });
});

describe('sorteio', () => {
  test('dois dias seguidos nunca têm o mesmo bug', () => {
    for (let tamanho = 2; tamanho <= 25; tamanho++) {
      const bugs = lista(tamanho);
      let ontem = bugDoDia(bugs, COMECO);
      for (let n = 1; n < 800; n++) {
        const dia = somarDias(COMECO, n);
        const hojeSorteado = bugDoDia(bugs, dia);
        assert.notEqual(hojeSorteado.id, ontem.id, `${tamanho} bugs, ${dia} repetiu ${ontem.id}`);
        ontem = hojeSorteado;
      }
    }
  });

  test('todo bug aparece uma vez antes de repetir', () => {
    for (let tamanho = 2; tamanho <= 25; tamanho++) {
      const bugs = lista(tamanho);
      for (let ciclo = 0; ciclo < 20; ciclo++) {
        const doCiclo = new Set();
        for (let n = 0; n < tamanho; n++) doCiclo.add(bugDoDia(bugs, somarDias(COMECO, ciclo * tamanho + n)).id);
        assert.equal(doCiclo.size, tamanho, `${tamanho} bugs, ciclo ${ciclo}`);
      }
    }
  });

  test('a mesma data dá sempre o mesmo bug, em qualquer ordem da lista', () => {
    const bugs = lista(12);
    const misturada = [...bugs].reverse();
    for (let n = 0; n < 200; n++) {
      const dia = somarDias(COMECO, n);
      assert.equal(bugDoDia(misturada, dia).id, bugDoDia(bugs, dia).id);
    }
  });

  test('lista vazia não tem bug, e com um só ele se repete', () => {
    assert.equal(bugDoDia([], '2026-11-29'), null);
    assert.equal(bugDoDia(lista(1), '2026-11-29').id, 'bug-00');
  });

  test('com os bugs de verdade, em cada fase da trilha, o próximo ano não repete dia seguido', () => {
    for (let quantas = 1; quantas <= FASES.length; quantas++) {
      const liberados = liberadosAte(quantas);
      let ontem = null;
      for (let n = 0; n < 366; n++) {
        const dia = somarDias('2026-11-01', n);
        const sorteado = bugDoDia(liberados, dia);
        assert.ok(liberados.includes(sorteado), `${dia}: sorteou um bug que não estava liberado`);
        if (liberados.length > 1 && ontem) assert.notEqual(sorteado, ontem, `${quantas} fases, ${dia} repetiu`);
        ontem = sorteado;
      }
    }
  });
});

describe('datas', () => {
  test('ontem e a virada de mês, de ano e do horário de verão', () => {
    assert.equal(ontemDe('2026-12-01'), '2026-11-30');
    assert.equal(ontemDe('2027-01-01'), '2026-12-31');
    assert.equal(ontemDe('2028-03-01'), '2028-02-29');
    assert.equal(somarDias('2026-11-01', 1), '2026-11-02');
  });

  test('últimos dias terminam hoje, do mais antigo pro mais novo', () => {
    const dias = ultimosDias('2026-11-29', 28);
    assert.equal(dias.length, 28);
    assert.equal(dias[0], '2026-11-02');
    assert.equal(dias.at(-1), '2026-11-29');
    assert.equal(diaDaSemana('2026-11-29'), 0);
  });

  test('a sequência só vale se o último conserto foi hoje ou ontem', () => {
    const desafio = { dia: '2026-11-28', sequencia: 4 };
    assert.equal(sequenciaAtual(desafio, '2026-11-28'), 4);
    assert.equal(sequenciaAtual(desafio, '2026-11-29'), 4);
    assert.equal(sequenciaAtual(desafio, '2026-11-30'), 0);
  });
});
