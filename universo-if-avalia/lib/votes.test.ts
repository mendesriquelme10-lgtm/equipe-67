
import assert from 'node:assert/strict';
import {
  getGoogleSheets,
  SPREADSHEET_ID
} from './google.ts';

async function main() {
  const sheets = getGoogleSheets();

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: 'Votos!A1:J1'
  });

  const headers = response.data.values?.[0] ?? [];

  const expected = [
    'id_recibo',
    'id_projeto',
    'hash_codigo',
    'c1',
    'c2',
    'c3',
    'c4',
    'nota_ponderada',
    'criado_em',
    'idempotency_key'
  ];

  assert.deepEqual(headers, expected);

  console.log('OK - Estrutura da aba Votos');
  console.log('TODOS OS TESTES APROVADOS!');
}

main().catch((error) => {
  console.error('FALHA - Verificacao da aba Votos');
  console.error('Tipo:', error.name);
  console.error('Codigo:', error.code);
  console.error('HTTP:', error.response?.status);

  if (error.code === 'ERR_ASSERTION') {
    console.error('Cabecalhos diferentes do esperado');
    console.log('Encontrados:', error.actual);
    console.log('Esperados:', error.expected);
  }

  process.exitCode = 1;
});

