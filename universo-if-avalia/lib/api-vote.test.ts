
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const URL = 'http://localhost:3000/api/votar';

async function main() {
  const token = process.env.TEST_TOKEN;

  if (!token || token.length !== 64) {
    throw new Error('Token de teste ausente ou invalido');
  }

  const payload = {
    token,
    projectId: 'NAC-024',
    scores: [5, 4, 3, 2],
    idempotencyKey: randomUUID()
  };

  async function send(body: object) {
    const response = await fetch(URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    return {
      status: response.status,
      data: await response.json()
    };
  }

  // Token invalido
  const invalid = await send({
    ...payload,
    token: '0'.repeat(64)
  });

  assert.equal(invalid.status, 403);
  console.log('OK - Token invalido rejeitado');

  // Primeiro voto
  const first = await send(payload);

  assert.equal(first.status, 200);
  assert.equal(first.data.ok, true);
  assert.equal(first.data.duplicate, false);
  assert.ok(first.data.receipt);

  console.log('OK - Voto registrado pela API');

  // Reenvio
  const retry = await send(payload);

  assert.equal(retry.status, 200);
  assert.equal(retry.data.duplicate, true);
  assert.equal(
    retry.data.receipt,
    first.data.receipt
  );

  console.log('OK - Comprovante recuperado');

  // Voto duplicado
  const duplicate = await send({
    ...payload,
    idempotencyKey: randomUUID()
  });

  assert.equal(duplicate.status, 409);
  assert.equal(
    duplicate.data.error,
    'ALREADY_EVALUATED'
  );

  console.log('OK - Voto duplicado bloqueado');

  console.log('TODOS OS TESTES APROVADOS!');
}

main().catch(error => {
  console.error('FALHA - Teste da API');
  console.error('Codigo:', error.code);
  console.error('Encontrado:', error.actual);
  console.error('Esperado:', error.expected);
  process.exitCode = 1;
});
