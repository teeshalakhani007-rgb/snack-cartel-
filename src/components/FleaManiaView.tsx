import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileSpreadsheet,
} from 'lucide-react';
import { FLEA_MANIA_CONFIG, MEMBERS } from '../config/cartelConfig';
import {
  appendFleaManiaOrderRow,
  clearCachedAccessToken,
  getAccessToken,
  initAuth,
  type FleaManiaSheetRow,
  type SpreadsheetMetadata,
} from '../utils/googleSheets';
import {
  buildWhatsAppUrl,
  createInitialOrderDraft,
  formatFleaManiaChaatOptions,
  formatFleaManiaSheetItems,
  formatWhatsAppMessage,
  getTotalItemCount,
  isFleaManiaClosed,
  type OrderDraft,
} from '../utils/orderUtils';
import {
  ConfirmSheetSaveModal,
  FleaManiaSheetPanel,
  type SavedSheetConfig,
} from './FleaManiaSheetPanel';
import { OrderBuilder } from './OrderBuilder';

const STORAGE_SHEET_KEY = 'snack-cartel-flea-mania-sheet';

const HOW_IT_WORKS = [
  '1) Build your order below.',
  '2) Tap send. It opens in WhatsApp, ready to message a Cartel member (and saves to the Flea Mania Google Sheet when connected).',
  '3) They confirm your order and give you a pickup code.',
  '4) Show your code at our stall on 19 Dec and pay by UPI.',
];

function loadSavedSheetConfig(): SavedSheetConfig | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_SHEET_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedSheetConfig>;
    if (parsed.spreadsheetId && parsed.sheetTitle) {
      return {
        spreadsheetId: parsed.spreadsheetId,
        spreadsheetTitle: parsed.spreadsheetTitle || 'Flea Mania Sheet',
        sheetTitle: parsed.sheetTitle,
      };
    }
    return null;
  } catch {
    return null;
  }
}

interface PreparedFleaOrder {
  customerName: string;
  customerPhone: string;
  draft: OrderDraft;
  memberId: string;
  memberName: string;
  memberPhone: string;
  message: string;
  whatsappUrl: string;
  sheetRow: FleaManiaSheetRow;
  savedCode?: string;
}

export function FleaManiaView() {
  const closed = isFleaManiaClosed();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState(MEMBERS[0].id);
  const [draft, setDraft] = useState<OrderDraft>(createInitialOrderDraft);

  const [errors, setErrors] = useState<{
    name?: string;
    phone?: string;
    items?: string;
  }>({});

  const [preparedOrder, setPreparedOrder] = useState<PreparedFleaOrder | null>(
    null
  );
  const [copied, setCopied] = useState(false);

  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [hasGoogleToken, setHasGoogleToken] = useState<boolean>(() =>
    Boolean(getAccessToken())
  );
  const [sheetConfig, setSheetConfig] = useState<SavedSheetConfig | null>(
    loadSavedSheetConfig
  );
  const [sheetMetadata, setSheetMetadata] =
    useState<SpreadsheetMetadata | null>(null);

  const [pendingModalRow, setPendingModalRow] =
    useState<FleaManiaSheetRow | null>(null);
  const [isSavingToSheet, setIsSavingToSheet] = useState(false);
  const [sheetSaveError, setSheetSaveError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user) => {
        setGoogleUser(user);
        setHasGoogleToken(Boolean(getAccessToken()));
      },
      () => {
        setHasGoogleToken(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleSheetConfigChange = (
    nextConfig: SavedSheetConfig | null,
    nextMetadata: SpreadsheetMetadata | null
  ) => {
    setSheetConfig(nextConfig);
    setSheetMetadata(nextMetadata);
    try {
      if (nextConfig) {
        window.localStorage.setItem(
          STORAGE_SHEET_KEY,
          JSON.stringify(nextConfig)
        );
      } else {
        window.localStorage.removeItem(STORAGE_SHEET_KEY);
      }
    } catch {
      // Ignore storage quota/privacy mode errors
    }
  };

  const openWhatsAppTab = (url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const nextErrors: { name?: string; phone?: string; items?: string } = {};
    if (!customerName.trim()) {
      nextErrors.name = 'Add your name so your member knows who to message.';
    }
    const phoneDigits = customerPhone.replace(/[^\d]/g, '');
    if (phoneDigits.length < 7) {
      nextErrors.phone = 'Enter your WhatsApp or phone number.';
    }
    if (getTotalItemCount(draft.quantities) < 1) {
      nextErrors.items = 'Add at least one item to your order.';
    }

    const member = MEMBERS.find((m) => m.id === selectedMemberId) ?? MEMBERS[0];

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setPreparedOrder(null);
      return;
    }

    const timeLabel = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    const trimmedNotes = draft.notes.trim();
    const sheetNotes = trimmedNotes
      ? `${trimmedNotes} (WhatsApp: ${member.name})`
      : `WhatsApp: ${member.name}`;

    const sheetRow: FleaManiaSheetRow = {
      code: '',
      time: timeLabel,
      name: customerName.trim(),
      phone: customerPhone.trim(),
      items: formatFleaManiaSheetItems(draft),
      chaatOptions: formatFleaManiaChaatOptions(draft),
      notes: sheetNotes,
      status: 'Pending',
    };

    const message = formatWhatsAppMessage({
      orderType: 'prebook',
      customerName,
      customerPhone,
      draft,
      member,
    });
    const whatsappUrl = buildWhatsAppUrl(member.phone, message);

    const nextPrepared: PreparedFleaOrder = {
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      draft: {
        ...draft,
        quantities: { ...draft.quantities },
      },
      memberId: member.id,
      memberName: member.name,
      memberPhone: member.phone,
      message,
      whatsappUrl,
      sheetRow,
    };

    setPreparedOrder(nextPrepared);
    setCopied(false);
    setSheetSaveError(null);

    if (hasGoogleToken && sheetConfig && getAccessToken()) {
      setPendingModalRow(sheetRow);
    } else {
      openWhatsAppTab(whatsappUrl);
    }
  };

  const handleConfirmSheetSave = async () => {
    if (!pendingModalRow || !sheetConfig) return;
    const token = getAccessToken();
    if (!token) {
      clearCachedAccessToken();
      setHasGoogleToken(false);
      setSheetSaveError(
        'Your Google session expired. Sign in with Google again to save this order.'
      );
      return;
    }

    setIsSavingToSheet(true);
    setSheetSaveError(null);
    try {
      const result = await appendFleaManiaOrderRow({
        spreadsheetId: sheetConfig.spreadsheetId,
        sheetTitle: sheetConfig.sheetTitle,
        accessToken: token,
        row: pendingModalRow,
      });

      setPreparedOrder((prev) => {
        if (!prev) return prev;
        const member =
          MEMBERS.find((m) => m.id === prev.memberId) ?? MEMBERS[0];
        const updatedMessage = formatWhatsAppMessage({
          orderType: 'prebook',
          customerName: prev.customerName,
          customerPhone: prev.customerPhone,
          orderCode: result.finalCode,
          draft: prev.draft,
          member,
        });
        const updatedWhatsappUrl = buildWhatsAppUrl(
          prev.memberPhone,
          updatedMessage
        );
        return {
          ...prev,
          message: updatedMessage,
          whatsappUrl: updatedWhatsappUrl,
          sheetRow: { ...prev.sheetRow, code: result.finalCode },
          savedCode: result.finalCode,
        };
      });

      setPendingModalRow(null);
    } catch (err) {
      if (!getAccessToken()) {
        setHasGoogleToken(false);
      }
      setSheetSaveError(
        err instanceof Error
          ? err.message
          : 'Could not save order to Google Sheets.'
      );
    } finally {
      setIsSavingToSheet(false);
    }
  };

  const handleCopy = async () => {
    if (!preparedOrder) return;
    try {
      await navigator.clipboard.writeText(preparedOrder.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
      {/* Header & Badges */}
      <section className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-lg bg-[#FFC93C] px-3 py-1 text-[14px] font-bold text-[#1A2238]">
            {FLEA_MANIA_CONFIG.eventDateDisplay}
          </span>
          <span className="rounded-lg bg-[#FFC93C] px-3 py-1 text-[14px] font-bold text-[#1A2238]">
            {FLEA_MANIA_CONFIG.venue}
          </span>
          <span className="rounded-lg bg-[#FFC93C] px-3 py-1 text-[14px] font-bold text-[#1A2238]">
            Closes {FLEA_MANIA_CONFIG.prebookCloseDisplay}
          </span>
          {FLEA_MANIA_CONFIG.prebookDiscountActive && (
            <span className="rounded-lg bg-[#FF7A1A] px-3 py-1 text-[14px] font-bold text-[#1A2238]">
              {FLEA_MANIA_CONFIG.earlyBirdDiscountPercent}% off · First{' '}
              {FLEA_MANIA_CONFIG.earlyBirdCustomerLimit} customers
            </span>
          )}
        </div>

        <h1 className="font-anton text-4xl text-[#1A2238] sm:text-5xl">
          Flea Mania
        </h1>

        <p className="text-base font-medium leading-relaxed text-[#1A2238]">
          Pre-book chip chaat and cotton candy for the carnival at IIDE, Andheri West. First {FLEA_MANIA_CONFIG.earlyBirdCustomerLimit} customers get {FLEA_MANIA_CONFIG.earlyBirdDiscountPercent}% off on all products.
        </p>
      </section>

      {closed ? (
        <section
          aria-live="polite"
          className="rounded-2xl border border-[#1A2238]/20 bg-[#FFFFFF] p-6 sm:p-8"
        >
          <p className="text-[17px] font-bold text-[#1A2238]">
            Pre-booking is closed. See you at the stall.
          </p>
        </section>
      ) : (
        <>
          {/* How it works */}
          <section
            aria-labelledby="prebook-how-heading"
            className="space-y-3 rounded-2xl border border-[#1A2238]/15 bg-[#FFFFFF] p-5 sm:p-6"
          >
            <h2
              id="prebook-how-heading"
              className="text-[17px] font-bold text-[#1A2238]"
            >
              How it works
            </h2>
            <ol className="space-y-2 text-[14px] font-medium text-[#1A2238]">
              {HOW_IT_WORKS.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          {/* Flea Mania Google Sheet Registry (only for Flea Mania orders) */}
          <FleaManiaSheetPanel
            user={googleUser}
            hasToken={hasGoogleToken}
            sheetConfig={sheetConfig}
            metadata={sheetMetadata}
            onAuthChange={(user, tokenReady) => {
              setGoogleUser(user);
              setHasGoogleToken(tokenReady);
            }}
            onSheetConfigChange={handleSheetConfigChange}
          />

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-8">
            <section
              aria-labelledby="prebook-details-heading"
              className="space-y-5 rounded-2xl border border-[#1A2238]/15 bg-[#FFFFFF] p-5 sm:p-6"
            >
              <h2
                id="prebook-details-heading"
                className="text-[17px] font-bold text-[#1A2238]"
              >
                Your details
              </h2>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="prebook-name"
                    className="mb-1.5 block text-[14px] font-semibold text-[#1A2238]"
                  >
                    Your name
                  </label>
                  <input
                    id="prebook-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (errors.name)
                        setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Your full name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={
                      errors.name ? 'prebook-name-error' : undefined
                    }
                    className="h-12 w-full rounded-xl border border-[#1A2238]/25 bg-[#FFF4E0] px-3.5 text-[16px] text-[#1A2238] placeholder:text-[#5A6275]"
                  />
                  {errors.name && (
                    <p
                      id="prebook-name-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-[14px] font-semibold text-[#B3261E]"
                    >
                      <AlertCircle
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{errors.name}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="prebook-phone"
                    className="mb-1.5 block text-[14px] font-semibold text-[#1A2238]"
                  >
                    Your WhatsApp / phone number
                  </label>
                  <input
                    id="prebook-phone"
                    type="tel"
                    required
                    inputMode="tel"
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      if (errors.phone)
                        setErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    placeholder="e.g. 98765 43210"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={
                      errors.phone ? 'prebook-phone-error' : undefined
                    }
                    className="h-12 w-full rounded-xl border border-[#1A2238]/25 bg-[#FFF4E0] px-3.5 text-[16px] text-[#1A2238] tabular-nums placeholder:text-[#5A6275]"
                  />
                  {errors.phone && (
                    <p
                      id="prebook-phone-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-[14px] font-semibold text-[#B3261E]"
                    >
                      <AlertCircle
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="prebook-member"
                    className="mb-1.5 block text-[14px] font-semibold text-[#1A2238]"
                  >
                    Member to message on WhatsApp
                  </label>
                  <select
                    id="prebook-member"
                    value={selectedMemberId}
                    onChange={(e) => setSelectedMemberId(e.target.value)}
                    className="h-12 w-full rounded-xl border border-[#1A2238]/25 bg-[#FFF4E0] px-3 text-[16px] font-medium text-[#1A2238]"
                  >
                    {MEMBERS.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name} — {member.displayPhone}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            <OrderBuilder
              mode="prebook"
              draft={draft}
              onChange={(next) => {
                setDraft(next);
                if (errors.items && getTotalItemCount(next.quantities) > 0) {
                  setErrors((prev) => ({ ...prev, items: undefined }));
                }
              }}
              itemsError={errors.items}
            />

            <div className="space-y-3">
              <button
                type="submit"
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A1A] px-6 py-3 text-base font-bold text-[#1A2238] active:scale-[0.98] cursor-pointer"
              >
                <span>
                  {hasGoogleToken && sheetConfig
                    ? 'Place Order (Save to Sheet & WhatsApp)'
                    : 'Send on WhatsApp'}
                </span>
                <ExternalLink className="h-5 w-5" aria-hidden="true" />
              </button>

              <p className="text-[14px] text-[#5A6275]">
                Your order isn&apos;t confirmed until a member replies with your pickup code. The {FLEA_MANIA_CONFIG.earlyBirdDiscountPercent}% discount applies to the first {FLEA_MANIA_CONFIG.earlyBirdCustomerLimit} Flea Mania pre-book customers. Pre-booking closes {FLEA_MANIA_CONFIG.prebookCloseDisplay}.
              </p>
            </div>
          </form>

          {preparedOrder && (
            <section
              aria-live="polite"
              className="space-y-4 rounded-2xl border border-[#1A2238]/25 bg-[#FFFFFF] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[17px] font-bold text-[#1A2238]">
                  Ready to send to {preparedOrder.memberName} on WhatsApp
                </p>

                {preparedOrder.savedCode && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#DCFCE7] px-3 py-1 text-[14px] font-bold text-[#166534]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Saved to Sheet ({preparedOrder.savedCode})</span>
                  </span>
                )}
              </div>

              {!preparedOrder.savedCode && sheetConfig && hasGoogleToken && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1259a8]/30 bg-[#EBF3FE] px-4 py-3 text-[14px]">
                  <span className="font-medium text-[#1A2238]">
                    Record this order row in{' '}
                    <span className="font-bold">
                      {sheetConfig.spreadsheetTitle}
                    </span>
                    .
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSheetSaveError(null);
                      setPendingModalRow(preparedOrder.sheetRow);
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1259a8] px-3.5 py-1.5 text-[14px] font-bold text-[#FFF4E0] cursor-pointer"
                  >
                    <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                    <span>Save to Google Sheet</span>
                  </button>
                </div>
              )}

              {!preparedOrder.savedCode && (!sheetConfig || !hasGoogleToken) && (
                <p className="rounded-xl bg-[#FFF4E0] px-3.5 py-2.5 text-[14px] font-medium text-[#5A6275]">
                  Sign in and connect your Flea Mania spreadsheet above if you
                  want to log this order to Google Sheets.
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={preparedOrder.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#FF7A1A] px-4 py-2 text-[14px] font-bold text-[#1A2238] active:scale-[0.98]"
                >
                  <span>Open WhatsApp ({preparedOrder.memberName})</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
                {preparedOrder.savedCode && sheetConfig && (
                  <a
                    href={`https://docs.google.com/spreadsheets/d/${sheetConfig.spreadsheetId}/edit`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#1259a8] bg-[#FFFFFF] px-4 py-2 text-[14px] font-bold text-[#1259a8] active:scale-[0.98]"
                  >
                    <span>View in Google Sheet</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#1A2238]/25 bg-[#FFF4E0] px-4 py-2 text-[14px] font-semibold text-[#1A2238] active:scale-[0.98] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Copy message</span>
                    </>
                  )}
                </button>
              </div>
              <div className="space-y-2 border-t border-[#1A2238]/10 pt-3">
                <p className="text-[14px] font-semibold text-[#5A6275]">
                  Or send this order directly to:
                </p>
                <div className="flex flex-wrap gap-2">
                  {MEMBERS.map((member) => (
                    <a
                      key={member.id}
                      href={buildWhatsAppUrl(
                        member.phone,
                        preparedOrder.message
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#1A2238]/20 bg-[#FFF4E0] px-3.5 py-2 text-[14px] font-semibold text-[#1A2238] hover:border-[#1A2238]/50"
                    >
                      <span>
                        {member.name} ({member.displayPhone})
                      </span>
                      <ExternalLink
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                    </a>
                  ))}
                </div>
              </div>
              <pre className="max-h-60 overflow-auto whitespace-pre-wrap rounded-xl border border-[#1A2238]/15 bg-[#FFF4E0] p-4 text-[14px] text-[#1A2238]">
                {preparedOrder.message}
              </pre>
            </section>
          )}
        </>
      )}

      {pendingModalRow && sheetConfig && (
        <ConfirmSheetSaveModal
          sheetConfig={sheetConfig}
          row={pendingModalRow}
          isSaving={isSavingToSheet}
          saveError={sheetSaveError}
          onConfirm={handleConfirmSheetSave}
          onCancel={() => {
            if (!isSavingToSheet) {
              setPendingModalRow(null);
              setSheetSaveError(null);
            }
          }}
        />
      )}
    </div>
  );
}

