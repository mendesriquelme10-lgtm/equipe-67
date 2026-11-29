
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { registerVote } from './votes.ts';

async function main() {
  const tokenHash = randomBytes(32).toString('hex');
  const projectId = 'EXT-005';

  const results = await Promise.all(
    Array.from({ length: 5 }, () =>
      registerVote(
        tokenHash,
        projectId,
        [5, 4, 3, 2],
        randomUUID()
      )
    )
  );

  const accepted = results.filter(
    r => r.ok && !r.duplicate
  );

  const rejected = results.filter(
    r => !r.ok && r.error === 'ALREADY_EVALUATED'
  );

  assert.equal(accepted.length, 1);
  assert.equal(rejected.length, 4);

  console.log('OK - Apenas um voto aceito');
  console.log('OK - Quatro votos duplicados bloqueados');
  console.log('OK - Concorrencia com chaves diferentes');
  console.log('TODOS OS TESTES APROVADOS!');
}

main().catch(error => {
  console.error('FALHA:', error.message);
  process.exitCode = 1;
});
