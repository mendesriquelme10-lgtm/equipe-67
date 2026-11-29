
import assert from 'node:assert/strict';
import { createVoteKey } from './votes.ts';

const tokenA = 'a'.repeat(64);
const tokenB = 'b'.repeat(64);

const key1 = createVoteKey(tokenA, 'EXT-001');
const key2 = createVoteKey(tokenA, 'EXT-001');
const key3 = createVoteKey(tokenA, 'EXT-002');
const key4 = createVoteKey(tokenB, 'EXT-001');

// Mesmo avaliador e mesmo projeto
assert.equal(key1, key2);
console.log('OK - Identificador consistente');

// Mesmo avaliador e projetos diferentes
assert.notEqual(key1, key3);
console.log('OK - Projetos diferentes');

// Avaliadores diferentes e mesmo projeto
assert.notEqual(key1, key4);
console.log('OK - Avaliadores diferentes');

// Formato SHA-256
assert.match(key1, /^[a-f0-9]{64}$/);
console.log('OK - Formato do identificador');

console.log('TODOS OS TESTES APROVADOS!');
