
import { google } from 'googleapis';

export const SPREADSHEET_ID =
  '1zK740keT5pssAEqKJcGG-Z8k5oylrN4Syg7WNSjwdIw';

export function getGoogleSheets() {
  const auth = new google.auth.GoogleAuth({
    scopes: [
      'https://www.googleapis.com/auth/spreadsheets.readonly'
    ]
  });

  return google.sheets({
    version: 'v4',
    auth
  });
}

export function getGoogleSheetsWriter() {
  const auth = new google.auth.GoogleAuth({
    scopes: [
      'https://www.googleapis.com/auth/spreadsheets'
    ]
  });

  return google.sheets({
    version: 'v4',
    auth
  });
}
