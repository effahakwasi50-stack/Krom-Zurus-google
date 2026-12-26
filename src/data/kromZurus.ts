export interface ServiceCategory {
  id: string;
  index: string;
  category: string;
  summary: string;
  accentHex: string;
  surfaceTint: string;
  services: string[];
}

export interface PressGalleryItem {
  id: string;
  src: string;
  category: string;
  title: string;
  caption: string;
  accentHex: string;
}

export const BRAND_INFO = {
  name: 'Krom Zurus',
  tagline: 'Fast, Neat & Affordable Printing & Design Since 2004',
  whatsappNumberRaw: '233244629051',
  primaryPhoneIntl: '+233 24 462 9051',
  secondaryPhoneIntl: '+233 27 462 9051',
  primaryPhoneLocal: '024 462 9051',
  secondaryPhoneLocal: '027 462 9051',
  email: 'kromzurus@gmail.com',
  factoryAddress: 'N1 Highway, Essipon, Sekondi-Takoradi, Ghana',
  postalAddress: 'P. O. Box 560, Sekondi, Takoradi',
  townOfficeAddress: 'Takoradi, Behind SSNIT Building',
} as const;

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'design-publishing',
    index: '01',
    category: 'Design & Publishing',
    summary:
      'Editorial layout, original graphic design, and durable book production.',
    accentHex: '#00AEEF',
    surfaceTint: '#F2FAFE',
    services: [
      'Graphic design',
      'Book printing and publishing',
      'Book binding and finishing',
    ],
  },
  {
    id: 'printing',
    index: '02',
    category: 'Printing',
    summary:
      'Short-run digital prints, high-volume offset runs, and wide-format signage.',
    accentHex: '#EC008C',
    surfaceTint: '#FDF4F9',
    services: [
      'Digital printing',
      'Offset printing',
      'Large-format printing (banners, stickers, and signage)',
    ],
  },
  {
    id: 'business-marketing',
    index: '03',
    category: 'Business & Marketing Materials',
    summary:
      'Corporate stationery, flyers, calendars, and numbered receipt books.',
    accentHex: '#D92332',
    surfaceTint: '#FEF4F5',
    services: [
      'Business cards',
      'Flyers and brochures',
      'Calendars',
      'Receipt and invoice books',
    ],
  },
  {
    id: 'events',
    index: '04',
    category: 'Events',
    summary:
      'Respectful funeral programs and celebration invitation suites.',
    accentHex: '#CA8A04',
    surfaceTint: '#FEFCE8',
    services: ['Invitations', 'Funeral packages'],
  },
  {
    id: 'branding-packaging',
    index: '05',
    category: 'Branding & Packaging',
    summary:
      'Custom T-shirts, corporate gift mugs, souvenirs, and product labels.',
    accentHex: '#1F2933',
    surfaceTint: '#F4F6F8',
    services: [
      'T-shirt branding',
      'Souvenir branding',
      'Packaging and labels',
    ],
  },
];

export const ALL_SERVICES: string[] = SERVICE_CATEGORIES.flatMap(
  (group) => group.services
);

export const COMPANY_PROFILE_IMAGE = {
  src: '/assets/aistudio/WhatsApp_Image_2026-12-26_at_5.34.49_PM_6f5a8eb6.jpeg',
  alt: 'kromZURUS Company Profile — Best Agency for Your Printing & Publishing, signed by General Manager Kwadwo Osei Effah',
  title: 'kromZURUS Company Profile',
} as const;

export const HERO_FEATURE_PHOTO: PressGalleryItem = {
  id: 'hero-apparel-mug',
  src: '/assets/aistudio/Gemini_Generated_Image_1ff0fa745ffdce1a__1__6e81973f.jpeg',
  category: 'Branding & Merchandise',
  title: 'Custom Branded T-Shirts & Ceramic Mugs',
  caption:
    'Signature Krom Zurus apparel and full-color mug printing produced in-house.',
  accentHex: '#D92332',
};

export const PRESS_GALLERY: PressGalleryItem[] = [
  {
    id: 'rollup-banners',
    src: '/assets/aistudio/Gemini_Generated_Image_1ff0fa745ffdce1a__4__9814805d.jpeg',
    category: 'Large-Format Printing',
    title: 'Roll-Up Banners & Event Displays',
    caption:
      'High-resolution roll-up stands and weather-resistant event signage built for visibility.',
    accentHex: '#00AEEF',
  },
  {
    id: 'photo-mugs',
    src: '/assets/aistudio/Gemini_Generated_Image_1ff0fa745ffdce1a__3__50b28d63.jpeg',
    category: 'Souvenir Branding',
    title: 'Personalized Photo & Gift Mugs',
    caption:
      'Photo-grade sublimation prints for birthdays, anniversaries, and corporate giveaways.',
    accentHex: '#EC008C',
  },
  {
    id: 'bulk-books',
    src: '/assets/aistudio/Gemini_Generated_Image_1ff0fa745ffdce1a__2__610494eb.jpeg',
    category: 'Book Printing & Binding',
    title: 'High-Volume Books & Institutional Manuals',
    caption:
      'Clean offset runs, guillotine trimming, and durable binding straight from our Essipon press.',
    accentHex: '#CA8A04',
  },
  {
    id: 'glossy-publishing',
    src: '/assets/aistudio/Gemini_Generated_Image_1ff0fa745ffdce1a_c650a05c.jpeg',
    category: 'Publishing House',
    title: 'Full-Color Publishing & Laminated Covers',
    caption:
      'Vibrant laminated covers and crisp spine finishing for authors, ministries, and schools.',
    accentHex: '#D92332',
  },
];

export const JOB_ROLES: string[] = [
  'Graphic Designer',
  'Machine Operator / Printer',
  'Book Binder & Finisher',
  'Sales / Front Desk Officer',
  'Customer Service',
  'Internship / National Service',
  'Other',
];
