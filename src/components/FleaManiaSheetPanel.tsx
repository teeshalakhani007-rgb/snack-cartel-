import { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  LogOut,
  Plus,
  RefreshCw,
} from 'lucide-react';
import {
  createFleaManiaSpreadsheet,
  extractSpreadsheetId,
  FLEA_MANIA_SHEET_HEADERS,
  fetchSpreadsheetMetadata,
  getAccessToken,
  googleSignIn,
  logoutGoogle,
  type FleaManiaSheetRow,
  type SpreadsheetMetadata,
} from '../utils/googleSheets';
import { GoogleSignInButton } from './GoogleSignInButton';

export interface SavedSheetConfig {
  spreadsheetId: string;
  spreadsheetTitle: string;
  sheetTitle: string;
}

interface FleaManiaSheetPanelProps {
  user: User | null;
  hasToken: boolean;
  sheetConfig: SavedSheetConfig | null;
  metadata: SpreadsheetMetadata | null;
  onAuthChange: (user: User | null, hasToken: boolean) => void;
  onSheetConfigChange: (
    nextConfig: SavedSheetConfig | null,
    nextMetadata: SpreadsheetMetadata | null
  ) => void;
}

export function FleaManiaSheetPanel({
  user,
  hasToken,
  sheetConfig,
  metadata,
  onAuthChange,
  onSheetConfigChange,
}: FleaManiaSheetPanelProps) {
  const [sheetInput, setSheetInput] = useState(
    sheetConfig?.spreadsheetId ?? ''
  );
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSignIn = async () => {
    setError(null);
    setStatusMessage(null);
    setIsSigningIn(true);
    try {
      const result = await googleSignIn();
      onAuthChange(result.user, true);

      if (sheetConfig?.spreadsheetId) {
        try {
          const meta = await fetchSpreadsheetMetadata(
            sheetConfig.spreadsheetId,
            result.accessToken
          );
          const matchedSheet =
            meta.sheets.find((s) => s.title === sheetConfig.sheetTitle)
              ?.title ??
            meta.sheets[0]?.title ??
            sheetConfig.sheetTitle;

          onSheetConfigChange(
            {
              spreadsheetId: meta.spreadsheetId,
              spreadsheetTitle: meta.title,
              sheetTitle: matchedSheet,
            },
            meta
          );
        } catch {
          // User can re-link or select another spreadsheet below
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Google sign-in was canceled or blocked.'
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setError(null);
    setStatusMessage(null);
    await logoutGoogle();
    onAuthChange(null, false);
  };

  const handleConnectSheet = async () => {
    setError(null);
    setStatusMessage(null);
    const token = getAccessToken();
    if (!token) {
      setError('Sign in with Google first to connect your spreadsheet.');
      return;
    }

    const id = extractSpreadsheetId(sheetInput);
    if (!id) {
      setError(
        'Paste a valid Google Sheets link (docs.google.com/spreadsheets/d/...) or spreadsheet ID.'
      );
      return;
    }

    setIsConnecting(true);
    try {
      const meta = await fetchSpreadsheetMetadata(id, token);
      const firstTab = meta.sheets[0]?.title;
      if (!firstTab) {
        throw new Error('No tabs were found in that Google Sheet.');
      }

      const nextConfig: SavedSheetConfig = {
        spreadsheetId: meta.spreadsheetId,
        spreadsheetTitle: meta.title,
        sheetTitle: firstTab,
      };

      onSheetConfigChange(nextConfig, meta);
      setSheetInput(meta.spreadsheetId);
      setStatusMessage(
        `Connected "${meta.title}" (${firstTab}) for Flea Mania orders.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not connect to that Google Sheet.'
      );
    } finally {
      setIsConnecting(false);
    }
  };

  const handleCreateSheet = async () => {
    setError(null);
    setStatusMessage(null);
    const token = getAccessToken();
    if (!token) {
      setError('Sign in with Google first to create the Flea Mania sheet.');
      return;
    }

    setIsCreating(true);
    try {
      const meta = await createFleaManiaSpreadsheet(token);
      const firstTab = meta.sheets[0]?.title ?? 'Flea Mania Orders';
      const nextConfig: SavedSheetConfig = {
        spreadsheetId: meta.spreadsheetId,
        spreadsheetTitle: meta.title,
        sheetTitle: firstTab,
      };
      onSheetConfigChange(nextConfig, meta);
      setSheetInput(meta.spreadsheetId);
      setStatusMessage(
        `Created "${meta.title}" with columns: ${FLEA_MANIA_SHEET_HEADERS.join(', ')}.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not create the Google Sheet.'
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleTabChange = (nextTabTitle: string) => {
    if (!sheetConfig) return;
    onSheetConfigChange(
      {
        ...sheetConfig,
        sheetTitle: nextTabTitle,
      },
      metadata
    );
    setStatusMessage(`Selected tab "${nextTabTitle}" for Flea Mania orders.`);
  };

  const handleRefreshTabs = async () => {
    if (!sheetConfig) return;
    const token = getAccessToken();
    if (!token) {
      setError('Sign in with Google to refresh tabs.');
      return;
    }
    setError(null);
    setIsConnecting(true);
    try {
      const meta = await fetchSpreadsheetMetadata(
        sheetConfig.spreadsheetId,
        token
      );
      const chosen =
        meta.sheets.find((s) => s.title === sheetConfig.sheetTitle)?.title ??
        meta.sheets[0]?.title ??
        sheetConfig.sheetTitle;
      onSheetConfigChange(
        {
          spreadsheetId: meta.spreadsheetId,
          spreadsheetTitle: meta.title,
          sheetTitle: chosen,
        },
        meta
      );
      setStatusMessage(`Synced tabs from "${meta.title}".`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not refresh spreadsheet tabs.'
      );
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnectSheet = () => {
    setError(null);
    setStatusMessage(null);
    setSheetInput('');
    onSheetConfigChange(null, null);
  };

  return (
    <section
      aria-labelledby="flea-sheet-heading"
      className="space-y-4 rounded-2xl border border-[#1A2238]/20 bg-[#FFFFFF] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#1A2238]/10 pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FileSpreadsheet
              className="h-5 w-5 text-[#1259a8]"
              aria-hidden="true"
            />
            <h2
              id="flea-sheet-heading"
              className="text-[17px] font-bold text-[#1A2238]"
            >
              Flea Mania Google Sheet Registry
            </h2>
          </div>
          <p className="text-[14px] text-[#5A6275]">
            Connected exclusively to Flea Mania pre-book orders (Small Events
            are never logged here). Columns:{' '}
            <span className="font-semibold text-[#1A2238]">
              {FLEA_MANIA_SHEET_HEADERS.join(', ')}
            </span>
            .
          </p>
        </div>

        {hasToken && sheetConfig && (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#DCFCE7] px-3 py-1 text-[14px] font-bold text-[#166534]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Sheet connected</span>
          </span>
        )}
      </div>

      {!hasToken ? (
        <div className="space-y-3 rounded-xl border border-[#1A2238]/15 bg-[#FFF4E0]/70 p-4">
          <p className="text-[14px] font-medium text-[#1A2238]">
            {user
              ? `Signed in as ${user.email || user.displayName}. Sign in again to refresh spreadsheet access for this session.`
              : 'Sign in with the Google account that owns your Flea Mania spreadsheet so orders can be recorded directly.'}
          </p>
          <GoogleSignInButton
            onClick={handleSignIn}
            disabled={isSigningIn}
            label={isSigningIn ? 'Signing in...' : 'Sign in with Google'}
          />
          {sheetConfig && (
            <p className="text-[14px] text-[#5A6275]">
              Saved spreadsheet:{' '}
              <span className="font-semibold text-[#1A2238]">
                {sheetConfig.spreadsheetTitle}
              </span>{' '}
              ({sheetConfig.sheetTitle})
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FFF4E0] px-4 py-3">
            <div className="text-[14px] text-[#1A2238]">
              <span className="font-semibold">Google account:</span>{' '}
              <span>{user?.email || user?.displayName || 'Connected'}</span>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1A2238]/20 bg-[#FFFFFF] px-3 py-1.5 text-[14px] font-semibold text-[#1A2238] hover:border-[#1A2238]/50 cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>

          <div className="space-y-3">
            <label
              htmlFor="flea-sheet-url"
              className="block text-[14px] font-semibold text-[#1A2238]"
            >
              Paste your shared Google Sheet link or ID
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                id="flea-sheet-url"
                type="text"
                value={sheetInput}
                onChange={(e) => setSheetInput(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/..."
                className="h-12 flex-1 rounded-xl border border-[#1A2238]/25 bg-[#FFF4E0] px-3.5 text-[15px] text-[#1A2238] placeholder:text-[#5A6275]"
              />
              <button
                type="button"
                onClick={handleConnectSheet}
                disabled={isConnecting || !sheetInput.trim()}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#1259a8] px-4 py-2 text-[14px] font-bold text-[#FFF4E0] disabled:opacity-50 cursor-pointer"
              >
                <Link2 className="h-4 w-4" aria-hidden="true" />
                <span>{isConnecting ? 'Connecting...' : 'Connect Sheet'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCreateSheet}
                disabled={isCreating}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#1A2238]/25 bg-[#FFF4E0] px-4 py-2 text-[14px] font-semibold text-[#1A2238] hover:border-[#1A2238]/60 disabled:opacity-50 cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isCreating
                    ? 'Creating spreadsheet...'
                    : 'Or create a new Flea Mania Google Sheet'}
                </span>
              </button>
            </div>
          </div>

          {sheetConfig && (
            <div className="space-y-3 rounded-xl border border-[#1A2238]/15 bg-[#FFF4E0]/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[14px] font-semibold text-[#5A6275]">
                    Active Flea Mania spreadsheet
                  </p>
                  <p className="text-[16px] font-bold text-[#1A2238]">
                    {sheetConfig.spreadsheetTitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`https://docs.google.com/spreadsheets/d/${sheetConfig.spreadsheetId}/edit`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1A2238]/25 bg-[#FFFFFF] px-3 py-1.5 text-[14px] font-semibold text-[#1259a8] hover:border-[#1259a8]"
                  >
                    <span>Open Sheet</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={handleRefreshTabs}
                    disabled={isConnecting}
                    aria-label="Refresh sheet tabs"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1A2238]/25 bg-[#FFFFFF] px-3 py-1.5 text-[14px] font-semibold text-[#1A2238] cursor-pointer"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    <span>Refresh</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDisconnectSheet}
                    className="inline-flex min-h-[40px] items-center rounded-xl border border-[#1A2238]/20 bg-[#FFFFFF] px-3 py-1.5 text-[14px] font-semibold text-[#5A6275] hover:text-[#1A2238] cursor-pointer"
                  >
                    Disconnect
                  </button>
                </div>
              </div>

              {metadata && metadata.sheets.length > 0 && (
                <div>
                  <label
                    htmlFor="flea-sheet-tab"
                    className="mb-1.5 block text-[14px] font-semibold text-[#1A2238]"
                  >
                    Sheet tab
                  </label>
                  <select
                    id="flea-sheet-tab"
                    value={sheetConfig.sheetTitle}
                    onChange={(e) => handleTabChange(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#1A2238]/25 bg-[#FFFFFF] px-3 text-[15px] font-medium text-[#1A2238] sm:max-w-xs"
                  >
                    {metadata.sheets.map((tab) => (
                      <option key={tab.sheetId} value={tab.title}>
                        {tab.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-[#B3261E] bg-[#FEE2E2] p-3.5 text-[14px] font-semibold text-[#B3261E]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {statusMessage && !error && (
        <p className="rounded-xl bg-[#DCFCE7] px-3.5 py-2.5 text-[14px] font-semibold text-[#166534]">
          {statusMessage}
        </p>
      )}
    </section>
  );
}

interface ConfirmSheetSaveModalProps {
  sheetConfig: SavedSheetConfig;
  row: FleaManiaSheetRow;
  isSaving: boolean;
  saveError: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmSheetSaveModal({
  sheetConfig,
  row,
  isSaving,
  saveError,
  onConfirm,
  onCancel,
}: ConfirmSheetSaveModalProps) {
  const fields: Array<{ label: string; value: string }> = [
    { label: 'Code', value: row.code || 'Auto-assigned (next row)' },
    { label: 'Time', value: row.time },
    { label: 'Name', value: row.name },
    { label: 'Phone', value: row.phone },
    { label: 'Items', value: row.items },
    { label: 'Chaat options', value: row.chaatOptions },
    { label: 'Notes', value: row.notes || '—' },
    { label: 'Status', value: row.status },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-sheet-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A2238]/60 p-4"
    >
      <div className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border-2 border-[#1A2238] bg-[#FFFFFF] p-5 shadow-xl sm:p-6">
        <div className="space-y-1">
          <h3
            id="confirm-sheet-modal-title"
            className="text-xl font-bold text-[#1A2238]"
          >
            Confirm Flea Mania Google Sheet Entry
          </h3>
          <p className="text-[14px] text-[#5A6275]">
            Add this new Flea Mania order row to{' '}
            <span className="font-bold text-[#1A2238]">
              {sheetConfig.spreadsheetTitle}
            </span>{' '}
            (tab:{' '}
            <span className="font-bold text-[#1A2238]">
              {sheetConfig.sheetTitle}
            </span>
            )?
          </p>
        </div>

        <dl className="divide-y divide-[#1A2238]/10 rounded-xl border border-[#1A2238]/15 bg-[#FFF4E0] px-4 py-2 text-[14px]">
          {fields.map((field) => (
            <div
              key={field.label}
              className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between sm:gap-4"
            >
              <dt className="font-semibold text-[#5A6275]">{field.label}</dt>
              <dd className="font-semibold text-[#1A2238] sm:text-right">
                {field.value}
              </dd>
            </div>
          ))}
        </dl>

        {saveError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-[#B3261E] bg-[#FEE2E2] p-3 text-[14px] font-semibold text-[#B3261E]"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>{saveError}</span>
          </div>
        )}

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#1A2238]/25 bg-[#FFF4E0] px-4 py-2 text-[14px] font-semibold text-[#1A2238] disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSaving}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#FF7A1A] px-5 py-2 text-[14px] font-bold text-[#1A2238] disabled:opacity-50 cursor-pointer"
          >
            {isSaving ? 'Saving to Sheet...' : 'Confirm & Save Row'}
          </button>
        </div>
      </div>
    </div>
  );
}
