
import { authenticateToken } from './tokens.ts';

async function main() {
  try {
    const token = process.env.TEST_TOKEN;

    if (!token) {
      throw new Error('TEST_TOKEN ausente');
    }

    const valid = await authenticateToken(token);

    if (!valid) {
      throw new Error('Token invalido ou inativo');
    }

    console.log('OK - Token valido e ativo');

    const invalid = await authenticateToken(
      '0'.repeat(64)
    );

    if (invalid !== null) {
      throw new Error('Falha na validacao');
    }

    console.log('OK - Token invalido rejeitado');
    console.log('TODOS OS TESTES APROVADOS!');

  } catch {
    console.error('FALHA - Teste de autenticacao');
    process.exitCode = 1;
  }
}

main();
