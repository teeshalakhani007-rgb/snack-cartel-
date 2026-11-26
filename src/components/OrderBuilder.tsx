import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import {
  FLEA_MANIA_CONFIG,
  MAX_GUESTS,
  type MenuItemId,
} from '../config/cartelConfig';
import {
  calculateEstimatedTotal,
  calculateFleaManiaDiscount,
  formatRupees,
  getTotalItemCount,
  type OrderDraft,
} from '../utils/orderUtils';

interface OrderBuilderProps {
  mode: 'prebook' | 'events';
  draft: OrderDraft;
  onChange: (next: OrderDraft) => void;
  itemsError?: string;
}

type CategoryChoice = 'chaat' | 'cotton' | 'both';
type ChaatTypeChoice = 'non-jain' | 'jain' | 'both';
type CottonColourChoice = 'pink' | 'blue' | 'both';

const QUANTITY_OPTIONS = Array.from({ length: MAX_GUESTS + 1 }, (_, i) => i);

interface QuantitySelectProps {
  id: string;
  label: string;
  unitPrice: number;
  priceLabel: string;
  value: number;
  onChange: (next: number) => void;
  containerClassName?: string;
}

function QuantitySelect({
  id,
  label,
  unitPrice,
  priceLabel,
  value,
  onChange,
  containerClassName = 'bg-[#FFFFFF]',
}: QuantitySelectProps) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1A2238]/15 p-3.5 ${containerClassName}`}
    >
      <div>
        <label
          htmlFor={id}
          className="block text-[16px] font-bold text-[#1A2238]"
        >
          {label}
        </label>
        <p className="text-[14px] font-medium text-[#5A6275] tabular-nums">
          {value > 0
            ? `${priceLabel} · Subtotal ${formatRupees(value * unitPrice)}`
            : priceLabel}
        </p>
      </div>

      <select
        id={id}
        aria-label={`${label} quantity`}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-12 min-w-[120px] rounded-xl border border-[#1A2238]/25 bg-[#FFFFFF] px-3.5 text-[16px] font-bold text-[#1A2238] tabular-nums cursor-pointer"
      >
        {QUANTITY_OPTIONS.map((num) => (
          <option key={num} value={num}>
            {num === 0 ? '0 (None)' : `${num}`}
          </option>
        ))}
      </select>
    </div>
  );
}

export function OrderBuilder({
  mode,
  draft,
  onChange,
  itemsError,
}: OrderBuilderProps) {
  const { quantities, notes } = draft;

  const [categoryChoice, setCategoryChoice] = useState<CategoryChoice>('both');
  const [chaatType, setChaatType] = useState<ChaatTypeChoice>('non-jain');
  const [cottonColour, setCottonColour] = useState<CottonColourChoice>('pink');

  const totalItems = getTotalItemCount(quantities);
  const subtotal = calculateEstimatedTotal(quantities);
  const hasPrebookDiscount =
    mode === 'prebook' && FLEA_MANIA_CONFIG.prebookDiscountActive;
  const { discount, finalTotal } = hasPrebookDiscount
    ? calculateFleaManiaDiscount(subtotal)
    : { discount: 0, finalTotal: subtotal };

  const clampQty = (raw: number) =>
    Math.max(0, Math.min(MAX_GUESTS, Math.floor(raw || 0)));

  const updateQuantity = (itemId: MenuItemId, nextRaw: number) => {
    onChange({
      ...draft,
      quantities: {
        ...quantities,
        [itemId]: clampQty(nextRaw),
      },
    });
  };

  const handleCategoryChange = (next: CategoryChoice) => {
    setCategoryChoice(next);
    const nextQuantities = { ...quantities };

    if (next === 'chaat') {
      nextQuantities['cotton-pink'] = 0;
      nextQuantities['cotton-blue'] = 0;
    } else if (next === 'cotton') {
      nextQuantities['chaat-non-jain'] = 0;
      nextQuantities['chaat-jain'] = 0;
    }

    onChange({
      ...draft,
      quantities: nextQuantities,
    });
  };

  const handleChaatTypeChange = (next: ChaatTypeChoice) => {
    setChaatType(next);
    const nonJain = quantities['chaat-non-jain'];
    const jain = quantities['chaat-jain'];
    const nextQuantities = { ...quantities };

    if (next === 'non-jain') {
      nextQuantities['chaat-non-jain'] = nonJain > 0 ? nonJain : jain;
      nextQuantities['chaat-jain'] = 0;
    } else if (next === 'jain') {
      nextQuantities['chaat-jain'] = jain > 0 ? jain : nonJain;
      nextQuantities['chaat-non-jain'] = 0;
    }

    onChange({
      ...draft,
      quantities: nextQuantities,
    });
  };

  const handleCottonColourChange = (next: CottonColourChoice) => {
    setCottonColour(next);
    const pink = quantities['cotton-pink'];
    const blue = quantities['cotton-blue'];
    const nextQuantities = { ...quantities };

    if (next === 'pink') {
      nextQuantities['cotton-pink'] = pink > 0 ? pink : blue;
      nextQuantities['cotton-blue'] = 0;
    } else if (next === 'blue') {
      nextQuantities['cotton-blue'] = blue > 0 ? blue : pink;
      nextQuantities['cotton-pink'] = 0;
    }

    onChange({
      ...draft,
      quantities: nextQuantities,
    });
  };

  const handleNotesChange = (nextNotes: string) => {
    onChange({
      ...draft,
      notes: nextNotes,
    });
  };

  const showChaat = categoryChoice === 'chaat' || categoryChoice === 'both';
  const showCotton = categoryChoice === 'cotton' || categoryChoice === 'both';

  return (
    <div className="space-y-8">
      {/* Estimated Requirements Box */}
      <section
        aria-labelledby="requirements-heading"
        className="space-y-6 rounded-2xl border border-[#1A2238]/15 bg-[#FFFFFF] p-5 sm:p-6"
      >
        <div className="space-y-1 border-b border-[#1A2238]/15 pb-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="requirements-heading"
              className="font-anton text-2xl text-[#1A2238]"
            >
              ESTIMATED REQUIREMENTS
            </h2>
            <span className="text-[14px] font-semibold text-[#5A6275] tabular-nums">
              {totalItems} {totalItems === 1 ? 'item' : 'items'}
            </span>
          </div>
          <p className="text-[14px] text-[#5A6275]">
            Choose chip chaat, cotton candy, or both, then enter your estimated count.
          </p>
        </div>

        {itemsError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-[#B3261E] bg-[#FEE2E2] p-3.5 text-[14px] font-semibold text-[#B3261E]"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{itemsError}</span>
          </div>
        )}

        {/* Step 1: Chip chaat, Cotton candy, or Both */}
        <div className="space-y-2.5">
          <span className="block text-[14px] font-semibold text-[#1A2238]">
            What would you like?
          </span>
          <div
            role="radiogroup"
            aria-label="What would you like?"
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
          >
            {(
              [
                { id: 'chaat', label: 'Only Chip Chaat' },
                { id: 'cotton', label: 'Only Cotton Candy' },
                { id: 'both', label: 'Both' },
              ] as const
            ).map((option) => {
              const selected = categoryChoice === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => handleCategoryChange(option.id)}
                  className={`min-h-[48px] rounded-xl border px-4 py-2.5 text-[15px] font-bold transition-colors active:scale-[0.98] cursor-pointer ${
                    selected
                      ? 'border-2 border-[#1A2238] bg-[#FF7A1A] text-[#1A2238]'
                      : 'border-[#1A2238]/20 bg-[#FFF4E0] text-[#1A2238] hover:border-[#1A2238]/50'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2a: Chip Chaat (Jain / Non-Jain + Estimated Quantity) */}
        {showChaat && (
          <div className="space-y-4 rounded-2xl border border-[#1A2238]/15 bg-[#FFF4E0]/60 p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-[17px] font-bold text-[#1A2238]">
                Chip chaat
              </h3>
              <span className="text-[14px] font-bold text-[#D4540A]">
                Non-Jain ₹89 · Jain ₹99
              </span>
            </div>

            <div className="space-y-2">
              <span className="block text-[14px] font-semibold text-[#1A2238]">
                Jain / Non-Jain option
              </span>
              <div
                role="radiogroup"
                aria-label="Chip chaat option"
                className="grid grid-cols-1 gap-2 sm:grid-cols-3"
              >
                {(
                  [
                    { id: 'non-jain', label: 'Non-Jain (₹89)' },
                    { id: 'jain', label: 'Jain (₹99)' },
                    { id: 'both', label: 'Both' },
                  ] as const
                ).map((opt) => {
                  const active = chaatType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => handleChaatTypeChange(opt.id)}
                      className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-[14px] font-bold transition-colors active:scale-[0.98] cursor-pointer ${
                        active
                          ? 'border-2 border-[#1A2238] bg-[#FFC93C] text-[#1A2238]'
                          : 'border-[#1A2238]/20 bg-[#FFFFFF] text-[#1A2238] hover:border-[#1A2238]/50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              {(chaatType === 'non-jain' || chaatType === 'both') && (
                <QuantitySelect
                  id="req-chaat-non-jain"
                  label="Chip chaat, Non-Jain"
                  unitPrice={89}
                  priceLabel="₹89 each"
                  value={quantities['chaat-non-jain']}
                  onChange={(val) => updateQuantity('chaat-non-jain', val)}
                />
              )}

              {(chaatType === 'jain' || chaatType === 'both') && (
                <QuantitySelect
                  id="req-chaat-jain"
                  label="Chip chaat, Jain"
                  unitPrice={99}
                  priceLabel="₹99 each (nachos & Jain sauces)"
                  value={quantities['chaat-jain']}
                  onChange={(val) => updateQuantity('chaat-jain', val)}
                />
              )}
            </div>
          </div>
        )}

        {/* Step 2b: Cotton Candy (Colour Options + Estimated Quantity) */}
        {showCotton && (
          <div className="space-y-4 rounded-2xl border border-[#1A2238]/15 bg-[#FFF4E0]/60 p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-[17px] font-bold text-[#1A2238]">
                Cotton candy
              </h3>
              <span className="text-[14px] font-bold text-[#D4540A]">
                ₹39 each · Hand-spun
              </span>
            </div>

            <div className="space-y-2">
              <span className="block text-[14px] font-semibold text-[#1A2238]">
                Colour option
              </span>
              <div
                role="radiogroup"
                aria-label="Cotton candy colour option"
                className="grid grid-cols-1 gap-2 sm:grid-cols-3"
              >
                {(
                  [
                    {
                      id: 'pink',
                      label: 'Pink',
                      swatch: 'bg-[#FF9EC7]',
                      activeBg: 'bg-[#FF9EC7]/45',
                    },
                    {
                      id: 'blue',
                      label: 'Blue',
                      swatch: 'bg-[#7CC8F5]',
                      activeBg: 'bg-[#7CC8F5]/45',
                    },
                    {
                      id: 'both',
                      label: 'Both colours',
                      swatch: 'bg-[#FFC93C]',
                      activeBg: 'bg-[#FFC93C]',
                    },
                  ] as const
                ).map((opt) => {
                  const active = cottonColour === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => handleCottonColourChange(opt.id)}
                      className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-[14px] font-bold transition-colors active:scale-[0.98] cursor-pointer ${
                        active
                          ? `border-2 border-[#1A2238] ${opt.activeBg} text-[#1A2238]`
                          : 'border-[#1A2238]/20 bg-[#FFFFFF] text-[#1A2238] hover:border-[#1A2238]/50'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-3.5 w-3.5 rounded-full border border-[#1A2238]/40 ${opt.swatch}`}
                      />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              {(cottonColour === 'pink' || cottonColour === 'both') && (
                <QuantitySelect
                  id="req-cotton-pink"
                  label="Cotton candy, Pink"
                  unitPrice={39}
                  priceLabel="₹39 each"
                  value={quantities['cotton-pink']}
                  onChange={(val) => updateQuantity('cotton-pink', val)}
                  containerClassName="bg-[#FF9EC7]/30"
                />
              )}

              {(cottonColour === 'blue' || cottonColour === 'both') && (
                <QuantitySelect
                  id="req-cotton-blue"
                  label="Cotton candy, Blue"
                  unitPrice={39}
                  priceLabel="₹39 each"
                  value={quantities['cotton-blue']}
                  onChange={(val) => updateQuantity('cotton-blue', val)}
                  containerClassName="bg-[#7CC8F5]/30"
                />
              )}
            </div>
          </div>
        )}
      </section>

      {/* Notes */}
      <section className="space-y-2 rounded-2xl border border-[#1A2238]/15 bg-[#FFFFFF] p-5">
        <label
          htmlFor="order-notes"
          className="block text-[14px] font-semibold text-[#1A2238]"
        >
          {mode === 'events'
            ? 'Anything else? (flavours, allergies, delivered or made at your place)'
            : 'Anything else? (flavours, allergies)'}
        </label>
        <textarea
          id="order-notes"
          rows={3}
          value={notes}
          onChange={(e) => handleNotesChange(e.target.value)}
          placeholder="Optional notes for our team..."
          className="w-full rounded-xl border border-[#1A2238]/25 bg-[#FFF4E0] px-3.5 py-2.5 text-[14px] text-[#1A2238] placeholder:text-[#5A6275]"
        />
      </section>

      {/* Live Estimated Total */}
      <section
        aria-live="polite"
        className="space-y-3 rounded-2xl border-2 border-[#1A2238] bg-[#FFFFFF] p-5"
      >
        {hasPrebookDiscount && (
          <div className="space-y-1.5 border-b border-[#1A2238]/15 pb-3 text-[14px]">
            <div className="flex items-center justify-between gap-2 text-[#5A6275]">
              <span>Subtotal</span>
              <span className="font-semibold tabular-nums">
                {formatRupees(subtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 font-semibold text-[#D4540A]">
              <span>
                Flea Mania {FLEA_MANIA_CONFIG.earlyBirdDiscountPercent}% off (first{' '}
                {FLEA_MANIA_CONFIG.earlyBirdCustomerLimit} customers)
              </span>
              <span className="tabular-nums">-{formatRupees(discount)}</span>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[16px] font-bold text-[#1A2238]">
              {hasPrebookDiscount
                ? 'Estimated total (after 10% off)'
                : 'Estimated total'}
            </p>
            <p className="text-[14px] text-[#5A6275]">
              {totalItems} {totalItems === 1 ? 'item' : 'items'} selected
              {hasPrebookDiscount
                ? ` · Eligible for first ${FLEA_MANIA_CONFIG.earlyBirdCustomerLimit} customers`
                : ''}
            </p>
          </div>
          <p className="text-[24px] font-bold text-[#D4540A] tabular-nums">
            {formatRupees(finalTotal)}
          </p>
        </div>
      </section>
    </div>
  );
}
