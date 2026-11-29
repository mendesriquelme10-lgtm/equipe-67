
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { getGoogleSheetsWriter } from './google.ts';

const TEST_SPREADSHEET_ID =
  '15xrage0JDyJDbvaArydSnhG86TDxujT1zmBxKj_In_k';

async function main() {
  const sheets = getGoogleSheetsWriter();

  const metadata = await sheets.spreadsheets.get({
    spreadsheetId: TEST_SPREADSHEET_ID,
    fields: 'sheets(properties(sheetId,title)'
      + ')'
  });

  const sheet = metadata.data.sheets?.find(
    s => s.properties?.title === 'Votos'
  );

  const sheetId = sheet?.properties?.sheetId;

  if (sheetId === undefined || sheetId === null) {
    throw new Error('Aba Votos nao encontrada');
  }

  const receipt = randomUUID();
  const key = 'voto_' + receipt.replace(/-/g, '');

  async function register() {
    return sheets.spreadsheets.batchUpdate({
      spreadsheetId: TEST_SPREADSHEET_ID,
      requestBody: {
        requests: [
          {
            addNamedRange: {
              namedRange: {
                name: key,
                range: {
                  sheetId,
                  startRowIndex: 0,
                  endRowIndex: 1,
                  startColumnIndex: 0,
                  endColumnIndex: 1
                }
              }
            }
          },
          {
            appendCells: {
              sheetId,
              rows: [{
                values: [
                  { userEnteredValue: { stringValue: receipt } },
                  { userEnteredValue: { stringValue: 'EXT-001' } },
                  { userEnteredValue: { stringValue: 'TESTE' } },
                  { userEnteredValue: { numberValue: 5 } },
                  { userEnteredValue: { numberValue: 4 } },
                  { userEnteredValue: { numberValue: 3 } },
                  { userEnteredValue: { numberValue: 2 } },
                  { userEnteredValue: { numberValue: 3.75 } },
                  { userEnteredValue: {
                    stringValue: new Date().toISOString()
                  }},
                  { userEnteredValue: { stringValue: key } }
                ]
              }],
              fields: 'userEnteredValue'
            }
          }
        ]
      }
    });
  }

  const results = await Promise.allSettled([
    register(),
    register(),
    register()
  ]);

  const success = results.filter(
    r => r.status === 'fulfilled'
  ).length;

  console.log('Gravacoes aceitas:', success);
  console.log('Requisicoes rejeitadas:', 3 - success);

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: TEST_SPREADSHEET_ID,
    range: 'Votos!A2:J'
  });

  const rows = response.data.values ?? [];
  const matching = rows.filter(r => r[0] === receipt);

  console.log('Votos registrados:', matching.length);

  assert.equal(success, 1);
  assert.equal(matching.length, 1);

  console.log('OK - Teste de concorrencia');
  console.log('OK - Apenas um voto registrado');
  console.log('TODOS OS TESTES APROVADOS!');
}

main().catch(error => {
  console.error('FALHA - Teste atomico');
  console.error('Codigo:', error.code);
  console.error('HTTP:', error.response?.status);
  process.exitCode = 1;
});
