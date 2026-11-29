
import { google } from 'googleapis';

export const SPREADSHEET_ID = '15xrage0JDyJDbvaArydSnhG86TDxujT1zmBxKj_In_k'; 

function createAuth(scopes: string[]) {
  const email = process.env.GOOGLE_CLIENT_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY;

  if (email || privateKey) {
    if (!email || !privateKey) {
      throw new Error('GOOGLE_CREDENTIALS_INCOMPLETE');
    }

    return new google.auth.GoogleAuth({
      credentials: {
        client_email: email,
        private_key: privateKey.replace(/\\n/g, '\n')
      },
      scopes
    });
  }

  return new google.auth.GoogleAuth({
    scopes
  });
}

export function getGoogleSheets() {
  const auth = createAuth([
    'https://www.googleapis.com/auth/spreadsheets.readonly'
  ]);

  return google.sheets({
    version: 'v4',
    auth
  });
}

export function getGoogleSheetsWriter() {
  const auth = createAuth([
    'https://www.googleapis.com/auth/spreadsheets'
  ]);

  return google.sheets({
    version: 'v4',
    auth
  });
}
