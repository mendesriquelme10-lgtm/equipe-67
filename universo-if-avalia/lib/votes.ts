
import { createHash, randomUUID } from 'node:crypto';
import { getGoogleSheetsWriter } from './google.ts';

import {
  calculateScore,
  isValidProject,
  isValidScores,
  isValidIdempotencyKey
} from './validation.ts';

// Ambiente exclusivo de testes
const VOTE_SPREADSHEET_ID =
  '15xrage0JDyJDbvaArydSnhG86TDxujT1zmBxKj_In_k';

export function createVoteKey(
  tokenHash: string,
  projectId: string
): string {
  return createHash('sha256')
    .update(`${tokenHash}:${projectId}`, 'utf8')
    .digest('hex');
}

export async function registerVote(
  tokenHash: string,
  projectId: string,
  scores: number[],
  idempotencyKey: string
) {

  // Validacao adicional
  if (
    !/^[a-f0-9]{64}$/.test(tokenHash) ||
    !isValidProject(projectId) ||
    !isValidScores(scores) ||
    !isValidIdempotencyKey(idempotencyKey)
  ) {
    throw new Error('INVALID_VOTE_DATA');
  }

  const sheets = getGoogleSheetsWriter();

  const key = 'voto_' + createVoteKey(
    tokenHash,
    projectId
  );

  const receipt = randomUUID();
  const score = calculateScore(scores);

  async function findPriorVote() {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: VOTE_SPREADSHEET_ID,
      range: 'Votos!A2:J',
      valueRenderOption: 'UNFORMATTED_VALUE'
    });

    const rows = response.data.values ?? [];

    const matches = rows.filter(
      row =>
        row[1] === projectId &&
        row[2] === tokenHash
    );

    if (matches.length > 1) {
      throw new Error('DUPLICATE_DATA_DETECTED');
    }

    return matches[0];
  }

  function resolvePriorVote(prior: any[]) {
    if (prior[9] !== idempotencyKey) {
      return {
        ok: false,
        error: 'ALREADY_EVALUATED'
      };
    }

    const sameScores = scores.every(
      (n, i) => Number(prior[3 + i]) === n
    );

    if (!sameScores) {
      return {
        ok: false,
        error: 'IDEMPOTENCY_CONFLICT'
      };
    }

    return {
      ok: true,
      duplicate: true,
      receipt: String(prior[0])
    };
  }

  const prior = await findPriorVote();

  if (prior) {
    return resolvePriorVote(prior);
  }

  const metadata = await sheets.spreadsheets.get({
    spreadsheetId: VOTE_SPREADSHEET_ID,
    fields: 'sheets(properties(sheetId,title))'
  });

  const sheetId = metadata.data.sheets?.find(
    s => s.properties?.title === 'Votos'
  )?.properties?.sheetId;

  if (sheetId === undefined || sheetId === null) {
    throw new Error('SHEETS_NOT_CONFIGURED');
  }

  try {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: VOTE_SPREADSHEET_ID,
      requestBody: {
        requests: [
          {
            addNamedRange: {
              namedRange: {

                // Identificador deterministico
                namedRangeId: key,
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
                  {
                    userEnteredValue: {
                      stringValue: receipt
                    }
                  },
                  {
                    userEnteredValue: {
                      stringValue: projectId
                    }
                  },
                  {
                    userEnteredValue: {
                      stringValue: tokenHash
                    }
                  },
                  ...scores.map(n => ({
                    userEnteredValue: {
                      numberValue: n
                    }
                  })),
                  {
                    userEnteredValue: {
                      numberValue: score
                    }
                  },
                  {
                    userEnteredValue: {
                      stringValue: new Date().toISOString()
                    }
                  },
                  {
                    userEnteredValue: {
                      stringValue: idempotencyKey
                    }
                  }
                ]
              }],
              fields: 'userEnteredValue'
            }
          }
        ]
      }
    });

    return {
      ok: true,
      duplicate: false,
      receipt
    };

  } catch (error) {

    const existing = await findPriorVote();

    if (existing) {
      return resolvePriorVote(existing);
    }

    throw error;
  }
}
