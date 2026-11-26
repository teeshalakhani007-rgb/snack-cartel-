import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
] as const;

export const FLEA_MANIA_SHEET_HEADERS = [
  'Code',
  'Time',
  'Name',
  'Phone',
  'Items',
  'Chaat options',
  'Notes',
  'Status',
] as const;

export interface SheetTabInfo {
  sheetId: number;
  title: string;
  index: number;
}

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  sheets: SheetTabInfo[];
}

export interface FleaManiaSheetRow {
  code: string;
  time: string;
  name: string;
  phone: string;
  items: string;
  chaatOptions: string;
  notes: string;
  status: string;
}

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  provider.addScope(scope);
}

let isSigningIn = false;
let cachedAccessToken: string | null = null;

export function initAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user && cachedAccessToken) {
      onAuthSuccess?.(user, cachedAccessToken);
    } else if (!isSigningIn) {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
}

export async function googleSignIn(): Promise<{
  user: User;
  accessToken: string;
}> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not obtain Google Sheets permission token.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export function getAccessToken(): string | null {
  return cachedAccessToken;
}

export function clearCachedAccessToken(): void {
  cachedAccessToken = null;
}

export async function logoutGoogle(): Promise<void> {
  await auth.signOut();
  cachedAccessToken = null;
}

export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlMatch?.[1]) {
    return urlMatch[1];
  }

  if (/^[a-zA-Z0-9-_]{20,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

function escapeSheetTitle(sheetTitle: string): string {
  return `'${sheetTitle.replace(/'/g, "''")}'`;
}

async function parseGoogleError(res: Response, fallback: string): Promise<string> {
  if (res.status === 401) {
    cachedAccessToken = null;
    return 'Your Google session expired. Please sign in with Google again.';
  }
  try {
    const data = (await res.json()) as {
      error?: { message?: string };
    };
    return data?.error?.message || fallback;
  } catch {
    return fallback;
  }
}

export async function fetchSpreadsheetMetadata(
  spreadsheetId: string,
  accessToken: string
): Promise<SpreadsheetMetadata> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    spreadsheetId
  )}?fields=spreadsheetId,properties.title,sheets.properties(sheetId,title,index)`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    throw new Error(
      await parseGoogleError(
        res,
        'Could not open that Google Sheet. Make sure the link is right and your Google account has edit access.'
      )
    );
  }

  const data = (await res.json()) as {
    spreadsheetId: string;
    properties?: { title?: string };
    sheets?: Array<{
      properties?: { sheetId?: number; title?: string; index?: number };
    }>;
  };

  const sheets: SheetTabInfo[] = (data.sheets ?? []).map((s, idx) => ({
    sheetId: s.properties?.sheetId ?? idx,
    title: s.properties?.title ?? `Sheet${idx + 1}`,
    index: s.properties?.index ?? idx,
  }));

  return {
    spreadsheetId: data.spreadsheetId || spreadsheetId,
    title: data.properties?.title || 'Untitled spreadsheet',
    sheets,
  };
}

export async function readSheetColumnA(
  spreadsheetId: string,
  sheetTitle: string,
  accessToken: string
): Promise<string[][]> {
  const range = `${escapeSheetTitle(sheetTitle)}!A1:H`;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    spreadsheetId
  )}/values/${encodeURIComponent(range)}`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    throw new Error(
      await parseGoogleError(res, 'Could not read rows from the selected tab.')
    );
  }

  const data = (await res.json()) as { values?: string[][] };
  return data.values ?? [];
}

export function buildNextFleaManiaCode(existingRows: string[][]): string {
  const existingOrderCount =
    existingRows.length > 0 &&
    existingRows[0]?.[0]?.trim().toLowerCase() === 'code'
      ? existingRows.length - 1
      : existingRows.length;

  const nextNum = Math.max(1, existingOrderCount + 1);
  return `FM-${String(nextNum).padStart(3, '0')}`;
}

export async function appendFleaManiaOrderRow(params: {
  spreadsheetId: string;
  sheetTitle: string;
  accessToken: string;
  row: FleaManiaSheetRow;
}): Promise<{ updatedRange: string; finalCode: string }> {
  const { spreadsheetId, sheetTitle, accessToken, row } = params;

  const existingRows = await readSheetColumnA(
    spreadsheetId,
    sheetTitle,
    accessToken
  );

  const hasHeader =
    existingRows.length > 0 &&
    existingRows[0].some((cell) => cell.trim().length > 0);

  const finalCode = row.code || buildNextFleaManiaCode(existingRows);

  const orderRow = [
    finalCode,
    row.time,
    row.name,
    row.phone,
    row.items,
    row.chaatOptions,
    row.notes,
    row.status,
  ];

  const valuesToAppend = hasHeader
    ? [orderRow]
    : [[...FLEA_MANIA_SHEET_HEADERS], orderRow];

  const range = `${escapeSheetTitle(sheetTitle)}!A:H`;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    spreadsheetId
  )}/values/${encodeURIComponent(
    range
  )}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      majorDimension: 'ROWS',
      values: valuesToAppend,
    }),
  });

  if (!res.ok) {
    throw new Error(
      await parseGoogleError(
        res,
        'Failed to save this Flea Mania order to your Google Sheet.'
      )
    );
  }

  const result = (await res.json()) as {
    updates?: { updatedRange?: string };
  };

  return {
    updatedRange: result.updates?.updatedRange ?? sheetTitle,
    finalCode,
  };
}

export async function createFleaManiaSpreadsheet(
  accessToken: string
): Promise<SpreadsheetMetadata> {
  const createRes = await fetch(
    'https://sheets.googleapis.com/v4/spreadsheets',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        properties: {
          title: 'The Snack Cartel — Flea Mania Registry',
        },
        sheets: [
          {
            properties: {
              title: 'Flea Mania Orders',
            },
          },
        ],
      }),
    }
  );

  if (!createRes.ok) {
    throw new Error(
      await parseGoogleError(
        createRes,
        'Could not create a new Google Sheet.'
      )
    );
  }

  const created = (await createRes.json()) as {
    spreadsheetId: string;
    properties?: { title?: string };
    sheets?: Array<{
      properties?: { sheetId?: number; title?: string; index?: number };
    }>;
  };

  const sheetTitle =
    created.sheets?.[0]?.properties?.title ?? 'Flea Mania Orders';
  const headerRange = `${escapeSheetTitle(sheetTitle)}!A1:H1`;

  const headerRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      created.spreadsheetId
    )}/values/${encodeURIComponent(headerRange)}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        majorDimension: 'ROWS',
        values: [[...FLEA_MANIA_SHEET_HEADERS]],
      }),
    }
  );

  if (!headerRes.ok) {
    throw new Error(
      await parseGoogleError(
        headerRes,
        'Created the Google Sheet, but could not write the header columns.'
      )
    );
  }

  return {
    spreadsheetId: created.spreadsheetId,
    title: created.properties?.title ?? 'The Snack Cartel — Flea Mania Registry',
    sheets: [
      {
        sheetId: created.sheets?.[0]?.properties?.sheetId ?? 0,
        title: sheetTitle,
        index: 0,
      },
    ],
  };
}
