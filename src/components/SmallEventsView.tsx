import { useState, type FormEvent } from 'react';
import { AlertCircle, Check, Copy, ExternalLink } from 'lucide-react';
import {
  MAX_GUESTS,
  MEMBERS,
  MIN_DAYS_AHEAD,
} from '../config/cartelConfig';
import {
  buildWhatsAppUrl,
  createInitialOrderDraft,
  formatDisplayDate,
  formatWhatsAppMessage,
  getMinEventDateISO,
  getTotalItemCount,
  type OrderDraft,
} from '../utils/orderUtils';
import { OrderBuilder } from './OrderBuilder';

const HOW_IT_WORKS = [
  '1) Tell us the date, guest count and where the event is.',
  "2) Choose what you'd like to order.",
  '3) Your order opens in WhatsApp, ready to send to us.',
  '4) We confirm availability, timing and the final price. Pay by UPI once confirmed.',
];

interface EventErrors {
  name?: string;
  address?: string;
  date?: string;
  guests?: string;
  items?: string;
}

export function SmallEventsView() {
  const minDateISO = getMinEventDateISO();

  const [name, setName] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState(MEMBERS[0].id);
  const [address, setAddress] = useState('');
  const [dateISO, setDateISO] = useState('');
  const [guestsRaw, setGuestsRaw] = useState('');
  const [occasion, setOccasion] = useState('');
  const [draft, setDraft] = useState<OrderDraft>(createInitialOrderDraft);

  const [errors, setErrors] = useState<EventErrors>({});
  const [preparedOrder, setPreparedOrder] = useState<{
    message: string;
    whatsappUrl: string;
    memberName: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const nextErrors: EventErrors = {};

    if (!name.trim()) {
      nextErrors.name = 'Add your name so your member knows who to message.';
    }
    if (!address.trim()) {
      nextErrors.address = 'Add the building or landmark for your event.';
    }
    if (!dateISO || dateISO < minDateISO) {
      nextErrors.date = `Pick an event date, at least ${MIN_DAYS_AHEAD} days from today.`;
    }

    const parsedGuests = Number(guestsRaw);
    if (
      !guestsRaw.trim() ||
      Number.isNaN(parsedGuests) ||
      !Number.isInteger(parsedGuests) ||
      parsedGuests < 1 ||
      parsedGuests > MAX_GUESTS
    ) {
      nextErrors.guests = `We only take small events: enter 1 to ${MAX_GUESTS} guests.`;
    }

    if (getTotalItemCount(draft.quantities) < 1) {
      nextErrors.items = 'Add at least one item to your order.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setPreparedOrder(null);
      return;
    }

    const member = MEMBERS.find((m) => m.id === selectedMemberId) ?? MEMBERS[0];

    const message = formatWhatsAppMessage({
      orderType: 'events',
      customerName: name,
      draft,
      member,
      eventDetails: {
        address,
        dateISO,
        guests: parsedGuests,
        occasion,
      },
    });
    const whatsappUrl = buildWhatsAppUrl(member.phone, message);

    setPreparedOrder({ message, whatsappUrl, memberName: member.name });
    setCopied(false);

    const link = document.createElement('a');
    link.href = whatsappUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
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
            Up to {MAX_GUESTS} guests
          </span>
          <span className="rounded-lg bg-[#FFC93C] px-3 py-1 text-[14px] font-bold text-[#1A2238]">
            Book {MIN_DAYS_AHEAD}+ days ahead
          </span>
        </div>

        <h1 className="font-anton text-4xl text-[#1A2238] sm:text-5xl">
          Small Events
        </h1>

        <p className="text-base font-medium leading-relaxed text-[#1A2238]">
          Birthdays, house parties, study-group treats. We only take small events, so every order gets proper attention.
        </p>
      </section>

      {/* How it works */}
      <section
        aria-labelledby="events-how-heading"
        className="space-y-3 rounded-2xl border border-[#1A2238]/15 bg-[#FFFFFF] p-5 sm:p-6"
      >
        <h2
          id="events-how-heading"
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

      {/* Form (no area selector) */}
      <form onSubmit={handleSubmit} noValidate className="space-y-8">
        <section
          aria-labelledby="event-details-heading"
          className="space-y-5 rounded-2xl border border-[#1A2238]/15 bg-[#FFFFFF] p-5 sm:p-6"
        >
          <h2
            id="event-details-heading"
            className="text-[17px] font-bold text-[#1A2238]"
          >
            Event details
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Your name */}
            <div>
              <label
                htmlFor="event-name"
                className="mb-1.5 block text-[14px] font-semibold text-[#1A2238]"
              >
                Your name
              </label>
              <input
                id="event-name"
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="Your full name"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'event-name-error' : undefined}
                className="h-12 w-full rounded-xl border border-[#1A2238]/25 bg-[#FFF4E0] px-3.5 text-[16px] text-[#1A2238] placeholder:text-[#5A6275]"
              />
              {errors.name && (
                <p
                  id="event-name-error"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-[14px] font-semibold text-[#B3261E]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{errors.name}</span>
                </p>
              )}
            </div>

            {/* Occasion */}
            <div>
              <label
                htmlFor="event-occasion"
                className="mb-1.5 block text-[14px] font-semibold text-[#1A2238]"
              >
                Occasion
              </label>
              <input
                id="event-occasion"
                type="text"
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                placeholder="e.g. 10th birthday"
                className="h-12 w-full rounded-xl border border-[#1A2238]/25 bg-[#FFF4E0] px-3.5 text-[16px] text-[#1A2238] placeholder:text-[#5A6275]"
              />
            </div>

            {/* Event date */}
            <div>
              <label
                htmlFor="event-date"
                className="mb-1.5 block text-[14px] font-semibold text-[#1A2238]"
              >
                Event date
              </label>
              <input
                id="event-date"
                type="date"
                required
                min={minDateISO}
                value={dateISO}
                onChange={(e) => {
                  setDateISO(e.target.value);
                  if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                }}
                aria-invalid={Boolean(errors.date)}
                aria-describedby={errors.date ? 'event-date-error' : 'event-date-hint'}
                className="h-12 w-full rounded-xl border border-[#1A2238]/25 bg-[#FFF4E0] px-3.5 text-[16px] text-[#1A2238]"
              />
              <p id="event-date-hint" className="mt-1 text-[14px] text-[#5A6275]">
                Earliest date: {formatDisplayDate(minDateISO)}
              </p>
              {errors.date && (
                <p
                  id="event-date-error"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-[14px] font-semibold text-[#B3261E]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{errors.date}</span>
                </p>
              )}
            </div>

            {/* Guests (max 80) */}
            <div>
              <label
                htmlFor="event-guests"
                className="mb-1.5 block text-[14px] font-semibold text-[#1A2238]"
              >
                Guests (max {MAX_GUESTS})
              </label>
              <input
                id="event-guests"
                type="number"
                required
                min={1}
                max={MAX_GUESTS}
                inputMode="numeric"
                value={guestsRaw}
                onChange={(e) => {
                  setGuestsRaw(e.target.value);
                  if (errors.guests) setErrors((prev) => ({ ...prev, guests: undefined }));
                }}
                placeholder="e.g. 25"
                aria-invalid={Boolean(errors.guests)}
                aria-describedby={errors.guests ? 'event-guests-error' : undefined}
                className="h-12 w-full rounded-xl border border-[#1A2238]/25 bg-[#FFF4E0] px-3.5 text-[16px] text-[#1A2238] tabular-nums placeholder:text-[#5A6275]"
              />
              {errors.guests && (
                <p
                  id="event-guests-error"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-[14px] font-semibold text-[#B3261E]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{errors.guests}</span>
                </p>
              )}
            </div>

            {/* Member to message on WhatsApp */}
            <div className="sm:col-span-2">
              <label
                htmlFor="event-member"
                className="mb-1.5 block text-[14px] font-semibold text-[#1A2238]"
              >
                Member to message on WhatsApp
              </label>
              <select
                id="event-member"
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

            {/* Event address */}
            <div className="sm:col-span-2">
              <label
                htmlFor="event-address"
                className="mb-1.5 block text-[14px] font-semibold text-[#1A2238]"
              >
                Event address
              </label>
              <textarea
                id="event-address"
                required
                rows={2}
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  if (errors.address) setErrors((prev) => ({ ...prev, address: undefined }));
                }}
                placeholder="Building, street, and landmark"
                aria-invalid={Boolean(errors.address)}
                aria-describedby={errors.address ? 'event-address-error' : undefined}
                className="w-full rounded-xl border border-[#1A2238]/25 bg-[#FFF4E0] px-3.5 py-2.5 text-[16px] text-[#1A2238] placeholder:text-[#5A6275]"
              />
              {errors.address && (
                <p
                  id="event-address-error"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-[14px] font-semibold text-[#B3261E]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{errors.address}</span>
                </p>
              )}
            </div>
          </div>
        </section>

        <OrderBuilder
          mode="events"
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
            <span>Send on WhatsApp</span>
            <ExternalLink className="h-5 w-5" aria-hidden="true" />
          </button>

          <p className="text-[14px] text-[#5A6275]">
            Final price and timing are confirmed by our team. Pay by UPI after they confirm.
          </p>
        </div>
      </form>

      {preparedOrder && (
        <section
          aria-live="polite"
          className="space-y-4 rounded-2xl border border-[#1A2238]/25 bg-[#FFFFFF] p-5 sm:p-6"
        >
          <p className="text-[17px] font-bold text-[#1A2238]">
            Ready to send to {preparedOrder.memberName} on WhatsApp
          </p>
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
                  href={buildWhatsAppUrl(member.phone, preparedOrder.message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#1A2238]/20 bg-[#FFF4E0] px-3.5 py-2 text-[14px] font-semibold text-[#1A2238] hover:border-[#1A2238]/50"
                >
                  <span>{member.name} ({member.displayPhone})</span>
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
          <pre className="max-h-60 overflow-auto whitespace-pre-wrap rounded-xl border border-[#1A2238]/15 bg-[#FFF4E0] p-4 text-[14px] text-[#1A2238]">
            {preparedOrder.message}
          </pre>
        </section>
      )}
    </div>
  );
}
