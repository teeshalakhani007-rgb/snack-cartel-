export type ViewId = 'home' | 'events' | 'prebook';

export type MenuItemId =
  | 'chaat-non-jain'
  | 'chaat-jain'
  | 'cotton-pink'
  | 'cotton-blue';

export interface MenuItem {
  id: MenuItemId;
  name: string;
  shortLabel: string;
  price: number;
  category: 'chaat' | 'cotton-candy';
  isJain: boolean;
  description: string;
  tint?: 'pink' | 'blue';
}

export interface TeamMember {
  id: string;
  name: string;
  displayPhone: string;
  phone: string;
}

export const MAX_GUESTS = 80;
export const MIN_DAYS_AHEAD = 3;

export const EVENTS_CONTACT = '919004012644';

export const MEMBERS: TeamMember[] = [
  {
    id: 'teesha',
    name: 'Teesha',
    displayPhone: '+91 90040 12644',
    phone: '919004012644',
  },
  {
    id: 'deepshika',
    name: 'Deepshika',
    displayPhone: '+91 93217 45649',
    phone: '919321745649',
  },
  {
    id: 'preksha',
    name: 'Preksha',
    displayPhone: '+91 91372 82130',
    phone: '919137282130',
  },
];

export const MENU: MenuItem[] = [
  {
    id: 'chaat-non-jain',
    name: 'Chip chaat, Non-Jain',
    shortLabel: 'Chip chaat, Non-Jain',
    price: 89,
    category: 'chaat',
    isJain: false,
    description: 'chips, veggies, sauces.',
  },
  {
    id: 'chaat-jain',
    name: 'Chip chaat, Jain',
    shortLabel: 'Chip chaat, Jain',
    price: 99,
    category: 'chaat',
    isJain: true,
    description: 'nachos and Jain sauces only.',
  },
  {
    id: 'cotton-pink',
    name: 'Cotton candy, pink',
    shortLabel: 'Cotton candy, pink',
    price: 39,
    category: 'cotton-candy',
    isJain: true,
    description: 'hand-spun.',
    tint: 'pink',
  },
  {
    id: 'cotton-blue',
    name: 'Cotton candy, blue',
    shortLabel: 'Cotton candy, blue',
    price: 39,
    category: 'cotton-candy',
    isJain: true,
    description: 'hand-spun.',
    tint: 'blue',
  },
];

export interface ChipOption {
  id: string;
  label: string;
  isJain: boolean;
}

export interface SauceOption {
  id: string;
  label: string;
  isJain: boolean;
}

export const CHIP_OPTIONS: ChipOption[] = [
  { id: 'orange-lays', label: "Orange Lay's", isJain: false },
  { id: 'blue-lays', label: "Blue Lay's", isJain: false },
  { id: 'yellow-lays', label: "Yellow Lay's", isJain: false },
  { id: 'orange-kurkure', label: 'Orange Kurkure', isJain: false },
  { id: 'salted-nachos', label: 'Salted nachos (Jain)', isJain: true },
  { id: 'jalapeno-nachos', label: 'Jalapeño nachos (Jain)', isJain: true },
];

export const VEGGIE_OPTIONS: { id: string; label: string; isJain: boolean }[] = [
  { id: 'onion', label: 'Onion', isJain: false },
  { id: 'capsicum', label: 'Capsicum', isJain: true },
  { id: 'tomato', label: 'Tomato', isJain: true },
  { id: 'lettuce', label: 'Lettuce', isJain: true },
];

export const SAUCE_OPTIONS: SauceOption[] = [
  { id: 'cheese-garlic', label: 'Cheese garlic', isJain: false },
  { id: 'creamy-caesar', label: 'Creamy Caesar (Jain)', isJain: true },
  { id: 'peri-peri', label: 'Peri peri', isJain: false },
  { id: 'chipotle', label: 'Chipotle (Jain)', isJain: true },
];

export const EXTRA_OPTIONS: { id: string; label: string }[] = [
  { id: 'beans', label: 'Beans' },
  { id: 'sour-cream', label: 'Sour cream' },
  { id: 'guac', label: 'Guac' },
];

export const BRAND_LOGO_URL =
  '/assets/aistudio/WhatsApp_Image_2026-11-14_at_3.02.31_PM_fec397c9.jpeg';

export const FLEA_MANIA_CONFIG = {
  eventDateDisplay: '19 Dec',
  prebookCloseDisplay: '17 Dec',
  prebookLastOpenISO: '2026-12-17',
  venue: 'IIDE, Andheri West',
  earlyBirdDiscountPercent: 10,
  earlyBirdCustomerLimit: 100,
  prebookDiscountActive: true,
} as const;
