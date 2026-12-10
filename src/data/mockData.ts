import { Product, Coupon, Order, UserProfile, CategoryInfo, HeroBanner } from '../types';
import heroPhotoMugsImg from '../assets/images/hero_photo_mugs_gifts_1796715656390.jpg';
import heroCustomTshirtsImg from '../assets/images/hero_custom_tshirts_1796715655352.jpg';
import heroCushionsFramesImg from '../assets/images/hero_cushions_frames_1796715657423.jpg';
import heroCelebrationCombosImg from '../assets/images/hero_celebration_combos_1796715658205.jpg';

export type { CategoryInfo };

const BUNDLED_HERO_ASSET_MAP: Record<string, string> = {
  '/src/assets/images/hero_photo_mugs_gifts_1796715656390.jpg': heroPhotoMugsImg,
  '/src/assets/images/hero_custom_tshirts_1796715655352.jpg': heroCustomTshirtsImg,
  '/src/assets/images/hero_cushions_frames_1796715657423.jpg': heroCushionsFramesImg,
  '/src/assets/images/hero_celebration_combos_1796715658205.jpg': heroCelebrationCombosImg
};

export function normalizeBannerImageUrl(image: string): string {
  const trimmed = String(image || '').trim();
  if (!trimmed) return heroPhotoMugsImg;
  return BUNDLED_HERO_ASSET_MAP[trimmed] || trimmed;
}

export const CATEGORIES_DATA: CategoryInfo[] = [
  {
    id: 'photo-mugs',
    name: 'Photo Mugs',
    hindiName: 'फोटो मग',
    slug: 'photo-mugs',
    icon: '☕',
    description: 'Ceramic, magic color changing & couple mugs with high-definition glossy photo print',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
    itemCount: 8
  },
  {
    id: 't-shirts',
    name: 'T-Shirts',
    hindiName: 'टी-शर्ट',
    slug: 't-shirts',
    icon: '👕',
    description: '100% breathable pure cotton customized T-shirts with fade-proof DTF printing',
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80',
    itemCount: 12
  },
  {
    id: 'photo-frames',
    name: 'Photo Frames',
    hindiName: 'फोटो फ्रेम',
    slug: 'photo-frames',
    icon: '🖼️',
    description: 'Premium synthetic wood, acrylic glass & LED warm backlight memory frames',
    image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80',
    itemCount: 10
  },
  {
    id: 'cushions',
    name: 'Cushions',
    hindiName: 'कुशन',
    slug: 'cushions',
    icon: '🛋️',
    description: 'Soft micro-velvet & magic reversible sequin cushions for anniversary & birthdays',
    image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=600&q=80',
    itemCount: 6
  },
  {
    id: 'mobile-covers',
    name: 'Mobile Covers',
    hindiName: 'मोबाइल कवर',
    slug: 'mobile-covers',
    icon: '📱',
    description: 'Shockproof hard matte & glass back covers customized for 500+ phone models',
    image: 'https://images.unsplash.com/photo-1586105251261-72a756497a11?auto=format&fit=crop&w=600&q=80',
    itemCount: 15
  },
  {
    id: 'key-rings',
    name: 'Key Rings',
    hindiName: 'की-रिंग',
    slug: 'key-rings',
    icon: '🔑',
    description: 'Custom engraved MDF, acrylic & metallic photo keychains for bike, car & gifts',
    image: 'https://images.unsplash.com/photo-1622434641406-a158123450f9?auto=format&fit=crop&w=600&q=80',
    itemCount: 9
  },
  {
    id: 'pvc-cards',
    name: 'PVC Cards',
    hindiName: 'पीवीसी कार्ड',
    slug: 'pvc-cards',
    icon: '🪪',
    description: 'High-gloss waterproof PVC ID cards, smart visiting cards & QR cards',
    image: 'https://images.unsplash.com/photo-1607344645866-009c320c5ab8?auto=format&fit=crop&w=600&q=80',
    itemCount: 7
  },
  {
    id: 'personalized-gifts',
    name: 'Personalized Gifts',
    hindiName: 'गिफ्ट कॉम्बो',
    slug: 'personalized-gifts',
    icon: '🎁',
    description: 'Engraved wooden plaques, acrylic Spotify music lamps, customized hampers & combos',
    image: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=600&q=80',
    itemCount: 14
  },
  {
    id: 'photo-printing',
    name: 'Photo Printing',
    hindiName: 'फोटो प्रिंटिंग',
    slug: 'photo-printing',
    icon: '📸',
    description: 'Studio grade ultra HD Kodak glossy paper prints with vibrant longevity guarantee',
    image: 'https://images.unsplash.com/photo-1552168324-d612d77725e3?auto=format&fit=crop&w=600&q=80',
    itemCount: 7
  },
  {
    id: 'printing-services',
    name: 'Printing Services',
    hindiName: 'डिजिटल प्रिंटिंग',
    slug: 'printing-services',
    icon: '🖨️',
    description: 'Commercial digital printing, business cards, flex banners, pamphlets & wedding cards',
    image: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=600&q=80',
    itemCount: 9
  }
];

export const INITIAL_BANNERS: HeroBanner[] = [
  {
    id: 'banner-mugs',
    kicker: 'Best-Selling Photo Gifts',
    title: 'Turn Memories Into',
    highlight: 'Personalized Photo Mugs',
    subtitle: 'High-gloss ceramic & magic color-changing mugs printed in Rajpur, Rohtas.',
    priceTag: 'From ₹299',
    image: heroPhotoMugsImg,
    imageAlt: 'Personalized ceramic photo coffee mugs and keepsake box',
    categoryId: 'photo-mugs',
    ctaLabel: 'Customize Mug',
    isActive: true
  },
  {
    id: 'banner-tshirts',
    kicker: 'Custom Apparel Studio',
    title: 'Wear Your Story With',
    highlight: '180 GSM Cotton T-Shirts',
    subtitle: 'Fade-proof DTF photo, couple & team T-shirts with WhatsApp proof approval.',
    priceTag: 'From ₹499',
    image: heroCustomTshirtsImg,
    imageAlt: 'Custom printed cotton T-shirts displayed on wooden hangers',
    categoryId: 't-shirts',
    ctaLabel: 'Design T-Shirt',
    isActive: true
  },
  {
    id: 'banner-decor',
    kicker: 'Home Decor & Keepsakes',
    title: 'Frame Every Smile With',
    highlight: 'Cushions & Photo Frames',
    subtitle: 'Soft velvet photo cushions & wooden frames delivered in 24–48h across Bihar.',
    priceTag: 'From ₹399',
    image: heroCushionsFramesImg,
    imageAlt: 'Velvet personalized photo cushions and wooden family portrait frames',
    categoryId: 'cushions',
    ctaLabel: 'Explore Decor',
    isActive: true
  },
  {
    id: 'banner-combos',
    kicker: 'Anniversary & Birthday Specials',
    title: 'Surprise Loved Ones With',
    highlight: 'Curated Gift Combos',
    subtitle: 'Ready-to-gift hampers with custom mugs, plaques, cushions & ribbon box.',
    priceTag: 'From ₹599',
    image: heroCelebrationCombosImg,
    imageAlt: 'Luxury personalized gift combo box with mug, cushion, and wooden plaque',
    categoryId: 'personalized-gifts',
    ctaLabel: 'Shop Combos',
    isActive: true
  }
];

export const INITIAL_PRODUCTS: Product[] = [];

export const INITIAL_COUPONS: Coupon[] = [
  {
    id: 'cp-1',
    code: 'KLASSY10',
    discountPercentage: 10,
    minOrderValue: 499,
    minOrderAmount: 499,
    description: 'Get 10% instant discount on orders above ₹499',
    isActive: true,
    expiresAt: '2026-12-31'
  },
  {
    id: 'cp-2',
    code: 'GIFT20',
    discountPercentage: 20,
    minOrderValue: 999,
    minOrderAmount: 999,
    description: 'Special 20% discount on personalized gift orders above ₹999',
    isActive: true,
    expiresAt: '2026-12-31'
  },
  {
    id: 'cp-3',
    code: 'WELCOME50',
    discountPercentage: 15,
    minOrderValue: 299,
    minOrderAmount: 299,
    description: 'Welcome offer! 15% discount for first-time shoppers in Bihar',
    isActive: true,
    expiresAt: '2026-12-31'
  }
];

export const INITIAL_ORDERS: Order[] = [];

export const DEMO_USER: UserProfile = {
  id: 'user-01',
  name: 'Khushboo Gupta',
  mobile: '9905542661',
  role: 'customer',
  savedAddresses: [
    {
      fullName: 'Khushboo Gupta',
      mobile: '9905542661',
      houseAddress: 'Klassy Print Studio, Main Market',
      villageTown: 'Rajpur',
      district: 'Rohtas',
      state: 'Bihar',
      pinCode: '802219',
      deliveryType: 'delivery'
    }
  ]
};

export const STORE_INFO = {
  name: 'KLASSY PRINT',
  logo: '/assets/aistudio/IMG_20260930_180840_5fb29966.jpg',
  owner: 'Khushboo Gupta',
  ownerHindi: 'खुशबू गुप्ता',
  tagline: 'आपकी यादें, हमारे प्रिंट में ❤️',
  businessType: 'Custom Gifts + Printing Shop',
  address: 'Rajpur Bazar Road, Near Durga Mandir, Rajpur, Rohtas, Bihar – 802219, India.',
  phone: '9905542661',
  whatsapp: '9905542661',
  instagram: 'Klassyprint',
  facebook: 'Klassy Print',
  youtube: 'Klassy Print',
  socials: {
    instagram: 'https://instagram.com/Klassyprint',
    facebook: 'https://facebook.com/KlassyPrint',
    youtube: 'https://youtube.com/@KlassyPrint'
  },
  email: 'support@klassyprint.in',
  timings: 'Monday to Sunday: 9:00 AM – 8:30 PM',
  mapQuery: 'Rajpur Bazar Road, Near Durga Mandir, Rajpur, Rohtas, Bihar 802219'
};

export const TESTIMONIALS = [
  {
    id: 1,
    name: 'Suman Gupta',
    location: 'Sasaram, Rohtas',
    rating: 5,
    comment: 'Ordered custom photo mug and cushion for my sister’s wedding anniversary. The print quality was super sharp and delivered within 48 hours right here in Rohtas! Amazing service by Klassy Print.',
    product: 'Personalized Photo Mug & Cushion',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80'
  },
  {
    id: 2,
    name: 'Vikram Rajput',
    location: 'Rajpur, Rohtas',
    rating: 5,
    comment: 'Humne apne cricket tournament ke liye 25 custom T-shirts print karwayi thi. Cloth quality bahut badhiya hai aur print wash ke baad bhi fade nahi hota. Best local printing shop!',
    product: 'Custom Printed Cotton T-Shirt',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80'
  },
  {
    id: 3,
    name: 'Priya Tiwari',
    location: 'Buxar / Patna',
    rating: 5,
    comment: 'The Magic mug and Acrylic LED Spotify lamp was a huge hit for my boyfriend’s birthday. The WhatsApp ordering process was smooth and the owner personally shared the preview proof before printing.',
    product: 'Magic Mug & Spotify Plaque',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80'
  }
];
