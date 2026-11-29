
import { createHash } from 'node:crypto';
import { getGoogleSheets, SPREADSHEET_ID } from './google.ts';
import { isValidToken } from './validation.ts';

export function hashToken(token: string): string {
  const salt = process.env.TOKEN_SALT;

  if (!salt) {
    throw new Error('SERVER_NOT_CONFIGURED');
  }

  return createHash('sha256')
    .update(token + salt, 'utf8')
    .digest('hex');
}

export async function authenticateToken(
  token: unknown
): Promise<string | null> {

  if (typeof token !== 'string' || !isValidToken(token)) {
    return null;
  }

  const hash = hashToken(token);
  const sheets = getGoogleSheets();

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: 'Tokens!A2:B',
    valueRenderOption: 'UNFORMATTED_VALUE'
  });

  const rows = response.data.values ?? [];

  const valid = rows.some(
    row => row[0] === hash && row[1] === true
  );

  return valid ? hash : null;
}
