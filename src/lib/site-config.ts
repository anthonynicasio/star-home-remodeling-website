export const siteConfig = {
  name: 'Caruso Florist & Flower Delivery',
  shortName: 'Caruso Florist',
  tagline: 'Handcrafted flowers, delivered across Washington, DC.',
  description:
    'Family and veteran-owned Washington, DC florist creating handcrafted arrangements and offering dependable same-day flower delivery.',
  url: 'https://www.carusoflorist.net',
  phone: {
    primary: '(202) 223-3816',
    primaryTel: '+12022233816',
    secondary: '',
    secondaryTel: '',
  },
  email: 'info@carusoflorist.net',
  address: {
    street: '1717 M Street NW',
    city: 'Washington',
    state: 'DC',
    zip: '20036',
    country: 'US',
  },
  hours: {
    weekdays: 'Monday–Friday: 6:00 AM – 5:00 PM',
    saturday: 'Saturday: 6:00 AM – 5:00 PM',
    sunday: 'Sunday: 7:00 AM – 12:00 PM',
  },
  social: {
    facebook: '' as string,
    instagram: '' as string,
    google: '' as string,
  },
  licensedAndInsured: false,
  license: {
    number: '',
    insurance: '',
  },
  warranty: '',
  reviewCount: '',
  rating: '',
  promo: {
    enabled: true,
    message: 'Same-day delivery available across Washington, DC',
    href: 'https://www.carusoflorist.net/',
  },
  serviceArea: [
    'Washington, DC',
    'Georgetown',
    'Capitol Hill',
    'Dupont Circle',
    'Downtown Washington',
    'Woodley Park',
  ],
  dmvZipPrefixes: ['20'],
  ga4Id: '',
  leadEmail: '',
} as const;

export function formatPhone(phone: string): string {
  return phone;
}

export function getNapString(): string {
  const { street, city, state, zip } = siteConfig.address;
  const line1 = street ? `${street}, ` : '';
  return `${line1}${city}, ${state}${zip ? ` ${zip}` : ''}`;
}
