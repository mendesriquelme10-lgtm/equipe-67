
import assert from 'node:assert/strict';

import {
  isValidProject,
  isValidScores,
  isValidToken,
  isValidIdempotencyKey,
  calculateScore
} from './validation.ts';

// Projetos
assert.equal(isValidProject('EXT-001'), true);
assert.equal(isValidProject('EXT-022'), true);
assert.equal(isValidProject('NAC-024'), true);
assert.equal(isValidProject('EXT-023'), false);
assert.equal(isValidProject('NAC-025'), false);
assert.equal(isValidProject('TESTE'), false);

console.log('OK - Validacao dos projetos');

// Notas
assert.equal(isValidScores([5, 4, 3, 2]), true);
assert.equal(isValidScores([6, 4, 3, 2]), false);
assert.equal(isValidScores([0, 4, 3, 2]), false);
assert.equal(isValidScores([5, 4, 3]), false);
assert.equal(isValidScores([4.5, 4, 3, 2]), false);

console.log('OK - Validacao das notas');

// Formato dos tokens
assert.equal(isValidToken('a'.repeat(64)), true);
assert.equal(isValidToken('123'), false);

console.log('OK - Formato dos tokens');

// Idempotencia
assert.equal(isValidIdempotencyKey('a'.repeat(32)), true);
assert.equal(isValidIdempotencyKey('123'), false);

console.log('OK - Formato da chave de idempotencia');

// Nota ponderada
assert.equal(calculateScore([5, 5, 5, 5]), 5);
assert.equal(calculateScore([1, 1, 1, 1]), 1);
assert.equal(calculateScore([5, 4, 3, 2]), 3.75);

console.log('OK - Calculo da nota ponderada');

console.log('\nTODOS OS TESTES APROVADOS!');
