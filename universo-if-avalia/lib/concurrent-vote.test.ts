
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { registerVote } from './votes.ts';

async function main() {
  const tokenHash = randomBytes(32).toString('hex');
  const projectId = 'EXT-003';
  const scores = [5, 4, 3, 2];
  const key = randomUUID();

  const results = await Promise.all(
    Array.from({ length: 5 }, () =>
      registerVote(tokenHash, projectId, scores, key)
    )
  );

  const accepted = results.filter(
    r => r.ok && !r.duplicate
  );

  const duplicates = results.filter(
    r => r.ok && r.duplicate
  );

  assert.equal(accepted.length, 1);
  assert.equal(duplicates.length, 4);

  const receipt = accepted[0].receipt;

  assert.ok(receipt);

  assert.ok(
    results.every(r => r.receipt === receipt)
  );

  console.log('OK - Apenas um voto aceito');
  console.log('OK - Quatro reenvios identificados');
  console.log('OK - Comprovantes identicos');
  console.log('TODOS OS TESTES APROVADOS!');
}

main().catch(error => {
  console.error('FALHA - Teste de concorrencia');
  console.error('Codigo:', error.code);
  console.error('HTTP:', error.response?.status);
  process.exitCode = 1;
});
