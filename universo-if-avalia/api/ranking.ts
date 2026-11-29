
import type {
  VercelRequest,
  VercelResponse
} from '@vercel/node';

import { getGoogleSheets } from '../lib/google.ts';

import {
  isValidProject,
  isValidScores,
  calculateScore
} from '../lib/validation.ts';

// Planilha de testes
const SPREADSHEET_ID =
  '15xrage0JDyJDbvaArydSnhG86TDxujT1zmBxKj_In_k';

const MIN_VOTES = 5;

const PROJECTS = [
  ...Array.from({ length: 22 }, (_, i) =>
    `EXT-${String(i + 1).padStart(3, '0')}`
  ),
  ...Array.from({ length: 24 }, (_, i) =>
    `NAC-${String(i + 1).padStart(3, '0')}`
  )
];

function round(value: number) {
  return Math.round(value * 100) / 100;
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    return res.status(405).json({
      ok: false,
      error: 'METHOD_NOT_ALLOWED'
    });
  }

  try {
    const sheets = getGoogleSheets();

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Votos!A2:J',
      valueRenderOption: 'UNFORMATTED_VALUE'
    });

    const rows = response.data.values ?? [];

    const groups = new Map<string, number[][]>();
    const registered = new Set<string>();

    for (const row of rows) {
      const projectId = row[1];
      const tokenHash = row[2];
      const scores = row.slice(3, 7);

      if (!isValidProject(projectId)) continue;
      if (!isValidScores(scores)) continue;

      if (
        typeof tokenHash !== 'string' ||
        !/^[a-f0-9]{64}$/.test(tokenHash)
      ) continue;

      const voteKey = `${tokenHash}:${projectId}`;

      if (registered.has(voteKey)) continue;

      registered.add(voteKey);

      if (!groups.has(projectId)) {
        groups.set(projectId, []);
      }

      groups.get(projectId)!.push(scores);
    }

    const ranking = PROJECTS.map(projectId => {
      const evaluations = groups.get(projectId) ?? [];
      const votes = evaluations.length;

      if (votes < MIN_VOTES) {
        return {
          projectId,
          votes,
          average: null,
          criteriaAverage: null,
          status: 'pending'
        };
      }

      const average = round(
        evaluations.reduce(
          (sum, scores) => sum + calculateScore(scores),
          0
        ) / votes
      );

      const criteriaAverage = Array.from(
        { length: 4 },
        (_, i) => round(
          evaluations.reduce(
            (sum, scores) => sum + scores[i],
            0
          ) / votes
        )
      );

      return {
        projectId,
        votes,
        average,
        criteriaAverage,
        status: 'ranked'
      };
    });

    return res.status(200).json({
      ok: true,
      ranking
    });

  } catch {
    console.error('Falha ao consultar ranking');

    return res.status(500).json({
      ok: false,
      error: 'INTERNAL_ERROR'
    });
  }
}
