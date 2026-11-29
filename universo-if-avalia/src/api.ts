
export interface PublicRankingItem {
  projectId: string;
  votes: number;
  average: number | null;
  criteriaAverage: number[] | null;
  status: 'ranked' | 'pending';
}

interface PublicRankingResponse {
  ok: boolean;
  ranking?: PublicRankingItem[];
  error?: string;
}

// Consulta do ranking
export async function loadPublicRanking(
  _endpoint: string
): Promise<PublicRankingItem[]> {

  const response = await fetch('/api/ranking', {
    method: 'GET',
    cache: 'no-store'
  });

  const result =
    await response.json() as PublicRankingResponse;

  if (
    !response.ok ||
    !result?.ok ||
    !Array.isArray(result.ranking)
  ) {
    throw new Error(
      'Não foi possível carregar o ranking.'
    );
  }

  return result.ranking;
}

// Dados da avaliação
export interface EvaluationPayload {
  action: 'evaluate';
  token: string;
  projectId: string;
  scores: number[];
  idempotencyKey: string;
}

// Comprovante da avaliação
export interface EvaluationReceipt {
  ok: boolean;
  duplicate?: boolean;
  receipt?: string;
  error?: string;
}

// Envio da avaliação
export async function submitEvaluation(
  _endpoint: string,
  payload: EvaluationPayload
): Promise<EvaluationReceipt> {

  const response = await fetch('/api/votar', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  const result =
    await response.json() as EvaluationReceipt;

  if (!response.ok || !result?.ok) {

    const messages: Record<string, string> = {
      INVALID_TOKEN:
        'Token inválido ou inativo.',

      INVALID_TOKEN_FORMAT:
        'Formato de token inválido.',

      INVALID_PROJECT:
        'Projeto inválido.',

      INVALID_SCORES:
        'Notas inválidas.',

      INVALID_IDEMPOTENCY_KEY:
        'Solicitação inválida.',

      ALREADY_EVALUATED:
        'Você já avaliou este projeto.',

      IDEMPOTENCY_CONFLICT:
        'Conflito na avaliação.',

      INTERNAL_ERROR:
        'Erro interno. Tente novamente.'
    };

    throw new Error(
      messages[result?.error ?? ''] ||
      'Não foi possível registrar a avaliação.'
    );
  }

  if (
    typeof result.receipt !== 'string' ||
    !result.receipt
  ) {
    throw new Error('Comprovante inválido.');
  }

  return result;
}
