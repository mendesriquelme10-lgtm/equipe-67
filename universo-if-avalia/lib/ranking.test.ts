
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { registerVote } from './votes.ts';

const URL = 'http://localhost:3000/api/ranking';

async function getRanking() {
  const response = await fetch(URL);

  assert.equal(response.status, 200);

  const data = await response.json();

  assert.equal(data.ok, true);
  assert.equal(data.ranking.length, 46);

  return data.ranking;
}

async function main() {
  const ranking = await getRanking();

  console.log('OK - 46 projetos encontrados');

  // Seleciona um projeto sem votos
  const project = ranking.find(
    (item: any) => item.votes === 0
  );

  assert.ok(project, 'Nenhum projeto sem votos disponível');

  const projectId = project.projectId;
  const scores = [5, 4, 3, 2];

  console.log('Projeto de teste:', projectId);

  assert.equal(project.status, 'pending');
  assert.equal(project.average, null);

  console.log('OK - Projeto sem votos fica pendente');

  // Registra cinco avaliações fictícias
  for (let i = 1; i <= 5; i++) {
    const tokenHash = randomBytes(32).toString('hex');

    const result = await registerVote(
      tokenHash,
      projectId,
      scores,
      randomUUID()
    );

    assert.equal(result.ok, true);
    assert.equal(result.duplicate, false);

    console.log(`OK - Voto ${i} registrado`);

    const updated = await getRanking();

    const item = updated.find(
      (p: any) => p.projectId === projectId
    );

    assert.ok(item);
    assert.equal(item.votes, i);

    if (i < 5) {
      assert.equal(item.status, 'pending');
      assert.equal(item.average, null);
      assert.equal(item.criteriaAverage, null);
    } else {
      assert.equal(item.status, 'ranked');
      assert.equal(item.average, 3.75);
      assert.deepEqual(
        item.criteriaAverage,
        [5, 4, 3, 2]
      );
    }
  }

  console.log('OK - Limite minimo de votos respeitado');
  console.log('OK - Media ponderada correta: 3.75');
  console.log('OK - Media dos criterios correta');
  console.log('TODOS OS TESTES APROVADOS!');
}

main().catch(error => {
  console.error('FALHA - Teste do ranking');
  console.error('Mensagem:', error.message);
  process.exitCode = 1;
});
