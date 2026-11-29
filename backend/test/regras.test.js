import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as r from '../src/regras.js';

// Simula chamadas seguidas até esvaziar as filas
function atender(filas) {
  const ordem = [];
  let ultimo = null;
  for (;;) {
    const tipo = r.escolherTipo(ultimo, Object.keys(filas).filter((t) => filas[t] > 0));
    if (!tipo) return ordem;
    filas[tipo]--;
    ordem.push((ultimo = tipo));
  }
}

test('alterna SP com as demais, preferindo SE', () => {
  assert.deepEqual(atender({ SP: 3, SE: 2, SG: 2 }), ['SP', 'SE', 'SP', 'SE', 'SP', 'SG', 'SG']);
});
test('sem SP, não repete o mesmo tipo se houver outro', () => {
  assert.deepEqual(atender({ SP: 0, SE: 2, SG: 2 }), ['SE', 'SG', 'SE', 'SG']);
});
test('repete o tipo quando é a única fila com gente', () => {
  assert.deepEqual(atender({ SP: 3, SE: 0, SG: 0 }), ['SP', 'SP', 'SP']);
});
test('filas vazias não geram chamada', () => {
  assert.equal(r.escolherTipo('SP', []), null);
});
test('numeração e limites da sequência', () => {
  const d = new Date(2026, 0, 5);
  assert.equal(r.gerarNumero(d, 'SP', 1), '260105-SP001');
  assert.equal(r.gerarNumero(d, 'SG', 999), '260105-SG999');
  assert.throws(() => r.gerarNumero(d, 'SG', 1000));
  assert.throws(() => r.gerarNumero(d, 'SG', 0));
  assert.throws(() => r.gerarNumero(d, 'XX', 1));
});
test('limites do expediente', () => {
  const as = (h, m, s) => r.noExpediente(new Date(2026, 10, 27, h, m, s));
  assert.equal(as(6, 59, 59), false);
  assert.equal(as(7, 0, 0), true);
  assert.equal(as(16, 59, 59), true);
  assert.equal(as(17, 0, 0), false);
});
test('máquina de estados', () => {
  assert.ok(r.podeMudar('CHAMADA', 'CHAMADA_NOVAMENTE'));
  assert.ok(r.podeMudar('CHAMADA_NOVAMENTE', 'NAO_COMPARECEU'));
  assert.ok(!r.podeMudar('CHAMADA', 'NAO_COMPARECEU')); // exige duas chamadas
  assert.ok(!r.podeMudar('ATENDIDA', 'AGUARDANDO'));
  assert.ok(!r.podeMudar('INEXISTENTE', 'CHAMADA'));
});
test('formato de data e hora para o MySQL', () => {
  assert.equal(r.dataHora(new Date(2026, 0, 5, 7, 3, 9, 4)), '2026-01-05 07:03:09.004');
});
