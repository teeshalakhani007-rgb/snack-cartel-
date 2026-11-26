import {
  FLEA_MANIA_CONFIG,
  MENU,
  MIN_DAYS_AHEAD,
  type MenuItemId,
  type TeamMember,
} from '../config/cartelConfig';

export type OrderQuantities = Record<MenuItemId, number>;

export interface ChaatCustomization {
  chipId: string;
  jainChipId: string;
  veggies: string[];
  sauces: string[];
  extras: string[];
}

export interface OrderDraft {
  quantities: OrderQuantities;
  chaatOptions: ChaatCustomization;
  notes: string;
}

export const INITIAL_QUANTITIES: OrderQuantities = {
  'chaat-non-jain': 0,
  'chaat-jain': 0,
  'cotton-pink': 0,
  'cotton-blue': 0,
};

export const INITIAL_CHAAT_CUSTOMIZATION: ChaatCustomization = {
  chipId: 'orange-lays',
  jainChipId: 'salted-nachos',
  veggies: ['capsicum', 'tomato'],
  sauces: ['chipotle'],
  extras: [],
};

export function createInitialOrderDraft(): OrderDraft {
  return {
    quantities: { ...INITIAL_QUANTITIES },
    chaatOptions: {
      chipId: INITIAL_CHAAT_CUSTOMIZATION.chipId,
      jainChipId: INITIAL_CHAAT_CUSTOMIZATION.jainChipId,
      veggies: [...INITIAL_CHAAT_CUSTOMIZATION.veggies],
      sauces: [...INITIAL_CHAAT_CUSTOMIZATION.sauces],
      extras: [...INITIAL_CHAAT_CUSTOMIZATION.extras],
    },
    notes: '',
  };
}

export function getLocalDateISO(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getMinEventDateISO(fromDate: Date = new Date()): string {
  const target = new Date(
    fromDate.getFullYear(),
    fromDate.getMonth(),
    fromDate.getDate() + MIN_DAYS_AHEAD
  );
  return getLocalDateISO(target);
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function isFleaManiaClosed(now: Date = new Date()): boolean {
  return getLocalDateISO(now) > FLEA_MANIA_CONFIG.prebookLastOpenISO;
}

export function getTotalItemCount(quantities: OrderQuantities): number {
  return Object.values(quantities).reduce((sum, qty) => sum + qty, 0);
}

export function getChaatCount(quantities: OrderQuantities): number {
  return quantities['chaat-non-jain'] + quantities['chaat-jain'];
}

export function calculateEstimatedTotal(quantities: OrderQuantities): number {
  return MENU.reduce((total, item) => {
    const qty = quantities[item.id] ?? 0;
    return total + qty * item.price;
  }, 0);
}

export function calculateFleaManiaDiscount(subtotal: number): {
  subtotal: number;
  discount: number;
  finalTotal: number;
} {
  if (!FLEA_MANIA_CONFIG.prebookDiscountActive || subtotal <= 0) {
    return { subtotal, discount: 0, finalTotal: subtotal };
  }
  const discount = Math.round(
    (subtotal * FLEA_MANIA_CONFIG.earlyBirdDiscountPercent) / 100
  );
  return {
    subtotal,
    discount,
    finalTotal: Math.max(0, subtotal - discount),
  };
}

export function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export interface WhatsAppMessagePayload {
  orderType: 'prebook' | 'events';
  customerName: string;
  customerPhone?: string;
  orderCode?: string;
  draft: OrderDraft;
  member?: TeamMember;
  eventDetails?: {
    address: string;
    dateISO: string;
    guests: number;
    occasion: string;
  };
}

export function formatFleaManiaSheetItems(draft: OrderDraft): string {
  const { quantities } = draft;
  const parts: string[] = [];

  for (const item of MENU) {
    const qty = quantities[item.id];
    if (qty > 0) {
      parts.push(`${item.shortLabel} x${qty}`);
    }
  }

  const subtotal = calculateEstimatedTotal(quantities);
  if (FLEA_MANIA_CONFIG.prebookDiscountActive) {
    const { finalTotal } = calculateFleaManiaDiscount(subtotal);
    return `${parts.join('; ')} (${formatRupees(finalTotal)} after 10% off)`;
  }

  return `${parts.join('; ')} (${formatRupees(subtotal)})`;
}

export function formatFleaManiaChaatOptions(draft: OrderDraft): string {
  const nonJain = draft.quantities['chaat-non-jain'] ?? 0;
  const jain = draft.quantities['chaat-jain'] ?? 0;
  const parts: string[] = [];

  if (nonJain > 0) parts.push(`Non-Jain x${nonJain}`);
  if (jain > 0) parts.push(`Jain x${jain}`);

  return parts.length > 0 ? parts.join(', ') : 'None (Cotton candy only)';
}

export function formatWhatsAppMessage(payload: WhatsAppMessagePayload): string {
  const {
    orderType,
    customerName,
    customerPhone,
    orderCode,
    draft,
    member,
    eventDetails,
  } = payload;
  const { quantities, notes } = draft;
  const estimatedTotal = calculateEstimatedTotal(quantities);

  const lines: string[] = [];

  lines.push('Hi Snack Cartel team!');
  if (orderType === 'prebook') {
    lines.push(
      `I would like to pre-book for Flea Mania (${FLEA_MANIA_CONFIG.eventDateDisplay}, ${FLEA_MANIA_CONFIG.venue}).`
    );
  } else {
    lines.push('I would like to request a Small Events order.');
  }

  lines.push('');
  if (orderCode) {
    lines.push(`*Order code:* ${orderCode}`);
  }
  lines.push(`*Name:* ${customerName.trim()}`);
  if (customerPhone?.trim()) {
    lines.push(`*Customer phone:* ${customerPhone.trim()}`);
  }

  if (member) {
    lines.push(`*Member contacted:* ${member.name} (${member.displayPhone})`);
  }

  if (orderType === 'events' && eventDetails) {
    lines.push(`*Event date:* ${formatDisplayDate(eventDetails.dateISO)}`);
    lines.push(`*Guests:* ${eventDetails.guests}`);
    lines.push(
      `*Occasion:* ${eventDetails.occasion.trim() || 'Not specified'}`
    );
    lines.push(`*Event address:* ${eventDetails.address.trim()}`);
  }

  lines.push('');
  lines.push('*Items:*');
  for (const item of MENU) {
    const qty = quantities[item.id];
    if (qty > 0) {
      lines.push(
        `- ${item.shortLabel}: ${qty} x ${formatRupees(item.price)} = ${formatRupees(qty * item.price)}`
      );
    }
  }

  if (orderType === 'prebook' && FLEA_MANIA_CONFIG.prebookDiscountActive) {
    const { subtotal, discount, finalTotal } = calculateFleaManiaDiscount(estimatedTotal);
    lines.push(`*Subtotal:* ${formatRupees(subtotal)}`);
    lines.push(
      `*Flea Mania ${FLEA_MANIA_CONFIG.earlyBirdDiscountPercent}% discount (first ${FLEA_MANIA_CONFIG.earlyBirdCustomerLimit} customers):* -${formatRupees(discount)}`
    );
    lines.push(`*Estimated total after discount:* ${formatRupees(finalTotal)}`);
  } else {
    lines.push(`*Estimated total:* ${formatRupees(estimatedTotal)}`);
  }

  if (notes.trim()) {
    lines.push('');
    lines.push(`*Notes:* ${notes.trim()}`);
  }

  lines.push('');
  if (orderType === 'prebook') {
    lines.push(
      FLEA_MANIA_CONFIG.prebookDiscountActive
        ? `Please confirm if my order is within the first ${FLEA_MANIA_CONFIG.earlyBirdCustomerLimit} customers for the ${FLEA_MANIA_CONFIG.earlyBirdDiscountPercent}% discount, and send my pickup code and UPI details.`
        : 'Please confirm and send my pickup code and UPI details.'
    );
  } else {
    lines.push('Please confirm availability, timing and final price for UPI payment.');
  }

  return lines.join('\n');
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const sanitized = phone.replace(/[^\d]/g, '');
  return `https://wa.me/${sanitized}?text=${encodeURIComponent(message)}`;
}

