
import assert from 'node:assert/strict';
import { randomUUID, randomBytes } from 'node:crypto';
import { registerVote } from './votes.ts';

async function main() {
  const tokenHash = randomBytes(32).toString('hex');
  const projectId = 'EXT-001';
  const scores = [5, 4, 3, 2];
  const key = randomUUID();

  // Primeiro voto
  const first = await registerVote(
    tokenHash, projectId, scores, key
  );

  assert.equal(first.ok, true);
  assert.equal(first.duplicate, false);
  assert.ok(first.receipt);

  console.log('OK - Primeiro voto registrado');

  // Reenvio da mesma solicitacao
  const retry = await registerVote(
    tokenHash, projectId, scores, key
  );

  assert.equal(retry.ok, true);
  assert.equal(retry.duplicate, true);
  assert.equal(retry.receipt, first.receipt);

  console.log('OK - Comprovante original recuperado');

  // Tentativa de votar novamente
  const duplicate = await registerVote(
    tokenHash, projectId, scores, randomUUID()
  );

  assert.equal(duplicate.ok, false);
  assert.equal(duplicate.error, 'ALREADY_EVALUATED');

  console.log('OK - Voto duplicado bloqueado');

  // Tentativa de alterar as notas
  const conflict = await registerVote(
    tokenHash, projectId, [1, 1, 1, 1], key
  );

  assert.equal(conflict.ok, false);
  assert.equal(conflict.error, 'IDEMPOTENCY_CONFLICT');

  console.log('OK - Alteracao indevida rejeitada');

  // Mesmo avaliador em outro projeto
  const another = await registerVote(
    tokenHash, 'EXT-002', scores, randomUUID()
  );

  assert.equal(another.ok, true);
  assert.equal(another.duplicate, false);
  assert.notEqual(another.receipt, first.receipt);

  console.log('OK - Avaliacao de outro projeto permitida');

  console.log('TODOS OS TESTES APROVADOS!');
}

main().catch(error => {
  console.error('FALHA - Registro de votos');
  console.error('Tipo:', error.name);
  console.error('Codigo:', error.code);
  console.error('HTTP:', error.response?.status);
  process.exitCode = 1;
});
