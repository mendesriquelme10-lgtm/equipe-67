
import type {
  VercelRequest,
  VercelResponse
} from '@vercel/node';

import {
  isValidProject,
  isValidScores,
  isValidToken,
  isValidIdempotencyKey
} from '../lib/validation.ts';

import { authenticateToken } from '../lib/tokens.ts';
import { registerVote } from '../lib/votes.ts';

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({
      ok: false,
      error: 'METHOD_NOT_ALLOWED'
    });
  }

  try {
    const body = typeof req.body === 'string'
      ? JSON.parse(req.body)
      : req.body;

    const {
      token,
      projectId,
      scores,
      idempotencyKey
    } = body ?? {};

    if (!isValidToken(token)) {
      return res.status(400).json({
        ok: false,
        error: 'INVALID_TOKEN_FORMAT'
      });
    }

    if (!isValidProject(projectId)) {
      return res.status(400).json({
        ok: false,
        error: 'INVALID_PROJECT'
      });
    }

    if (!isValidScores(scores)) {
      return res.status(400).json({
        ok: false,
        error: 'INVALID_SCORES'
      });
    }

    if (!isValidIdempotencyKey(idempotencyKey)) {
      return res.status(400).json({
        ok: false,
        error: 'INVALID_IDEMPOTENCY_KEY'
      });
    }

    const tokenHash = await authenticateToken(token);

    if (!tokenHash) {
      return res.status(403).json({
        ok: false,
        error: 'INVALID_TOKEN'
      });
    }

    const result = await registerVote(
      tokenHash,
      projectId,
      scores,
      idempotencyKey
    );

    if (!result.ok) {
      return res.status(409).json(result);
    }

    return res.status(200).json(result);

  } catch (error) {
    if (error instanceof SyntaxError) {
      return res.status(400).json({
        ok: false,
        error: 'INVALID_JSON'
      });
    }

    console.error('Falha interna na API de votacao');

    return res.status(500).json({
      ok: false,
      error: 'INTERNAL_ERROR'
    });
  }
}
