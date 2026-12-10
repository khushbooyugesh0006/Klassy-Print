import { FestivalId, FestivalSettingsData, FestivalThemePreset } from '../types';

export const FESTIVAL_IDS: FestivalId[] = [
  'dussehra',
  'diwali',
  'chhath-puja',
  'holi',
  'raksha-bandhan',
  'durga-puja',
  'eid',
  'christmas',
  'new-year',
  'makar-sankranti'
];

export const FESTIVAL_PRESETS: Record<FestivalId, FestivalThemePreset> = {
  dussehra: {
    id: 'dussehra',
    nameHindi: 'दशहरा',
    nameEnglish: 'Dussehra',
    greetingLine: 'विजयादशमी की हार्दिक शुभकामनाएँ • शुभ दशहरा स्पेशल ऑफर',
    animationLabel: 'फूलों की पंखुड़ियाँ और उत्सव की सजावट',
    primaryColor: '#b45309',
    secondaryColor: '#991b1b',
    accentColor: '#f59e0b',
    bannerGradient: 'linear-gradient(135deg, #450a0a 0%, #991b1b 45%, #b45309 100%)',
    stripBgColor: '#7c2d12',
    stripTextColor: '#fef3c7',
    badgeBgColor: '#d97706',
    defaultOfferTitle: 'शुभ दशहरा महोत्सव — कस्टम गिफ्ट्स पर विशेष छूट!',
    defaultOfferDescription:
      'विजयादशमी के पावन अवसर पर फोटो मग, टी-शर्ट, कुशन और पर्सनलाइज्ड गिफ्ट्स पर पाएं खास फेस्टिवल डिस्काउंट।',
    defaultDiscountPercentage: 20,
    defaultCouponCode: 'DUSSEHRA20',
    defaultCtaLabel: 'Shop Dussehra Deals',
    symbolText: '🌼'
  },
  diwali: {
    id: 'diwali',
    nameHindi: 'दिवाली',
    nameEnglish: 'Diwali',
    greetingLine: 'शुभ दीपावली • रोशनी, खुशियों और यादगार उपहारों का त्योहार',
    animationLabel: 'दीये, चमकती लाइटें और हल्की आतिशबाजी',
    primaryColor: '#d97706',
    secondaryColor: '#311042',
    accentColor: '#fbbf24',
    bannerGradient: 'linear-gradient(135deg, #1e1035 0%, #5b1846 48%, #b45309 100%)',
    stripBgColor: '#2e1065',
    stripTextColor: '#fde68a',
    badgeBgColor: '#f59e0b',
    defaultOfferTitle: 'दीपावली महा बचत — कस्टम प्रिंट और गिफ्ट कॉम्बो पर भारी छूट!',
    defaultOfferDescription:
      'परिवार और दोस्तों के लिए फोटो फ्रेम, मैजिक मग, प्रिंटेड टी-शर्ट और दिवाली स्पेशल गिफ्ट पैक पर शानदार ऑफर।',
    defaultDiscountPercentage: 25,
    defaultCouponCode: 'DIWALI25',
    defaultCtaLabel: 'Shop Diwali Specials',
    symbolText: '🪔'
  },
  'chhath-puja': {
    id: 'chhath-puja',
    nameHindi: 'छठ पूजा',
    nameEnglish: 'Chhath Puja',
    greetingLine: 'लोक आस्था के महापर्व छठ पूजा की हार्दिक शुभकामनाएँ',
    animationLabel: 'सूर्य, पानी की लहरें और फूलों की सुंदर सजावट',
    primaryColor: '#c2410c',
    secondaryColor: '#0c4a6e',
    accentColor: '#fb923c',
    bannerGradient: 'linear-gradient(135deg, #082f49 0%, #9a3412 52%, #ea580c 100%)',
    stripBgColor: '#7c2d12',
    stripTextColor: '#ffedd5',
    badgeBgColor: '#ea580c',
    defaultOfferTitle: 'छठ पूजा महापर्व स्पेशल — बिहार & रोहतास फेस्टिवल ऑफर',
    defaultOfferDescription:
      'छठ महापर्व के पावन अवसर पर फैमिली फोटो फ्रेम, ट्रेडिशनल प्रिंट टी-शर्ट और कस्टम गिफ्ट्स पर विशेष छूट एवं तेज डिलीवरी।',
    defaultDiscountPercentage: 20,
    defaultCouponCode: 'CHHATH20',
    defaultCtaLabel: 'Explore Chhath Offers',
    symbolText: '🌅'
  },
  holi: {
    id: 'holi',
    nameHindi: 'होली',
    nameEnglish: 'Holi',
    greetingLine: 'रंगों के महापर्व होली की हार्दिक शुभकामनाएँ • Happy Holi',
    animationLabel: 'रंगों के कण और गुलाल का इफेक्ट',
    primaryColor: '#be185d',
    secondaryColor: '#4c1d95',
    accentColor: '#ec4899',
    bannerGradient: 'linear-gradient(135deg, #701a75 0%, #be185d 45%, #0284c7 100%)',
    stripBgColor: '#831843',
    stripTextColor: '#fce7f3',
    badgeBgColor: '#db2777',
    defaultOfferTitle: 'रंग बरसे होली सेल — कस्टमाइज्ड टी-शर्ट और मग पर धमाका ऑफर!',
    defaultOfferDescription:
      'होली स्पेशल व्हाइट टी-शर्ट, कपल टी-शर्ट, फोटो मग और कलरफुल मोबाइल कवर पर पाएं खास होली डिस्काउंट।',
    defaultDiscountPercentage: 25,
    defaultCouponCode: 'HOLI25',
    defaultCtaLabel: 'Shop Holi Colors',
    symbolText: '🎨'
  },
  'raksha-bandhan': {
    id: 'raksha-bandhan',
    nameHindi: 'रक्षाबंधन',
    nameEnglish: 'Raksha Bandhan',
    greetingLine: 'रक्षाबंधन के पावन पर्व की शुभकामनाएँ • भाई-बहन के प्यार का तोहफा',
    animationLabel: 'रेशमी चमक और गुलाब की पंखुड़ियाँ',
    primaryColor: '#9f1239',
    secondaryColor: '#4c0519',
    accentColor: '#fb7185',
    bannerGradient: 'linear-gradient(135deg, #4c0519 0%, #9f1239 50%, #d97706 100%)',
    stripBgColor: '#881337',
    stripTextColor: '#ffe4e6',
    badgeBgColor: '#e11d48',
    defaultOfferTitle: 'रक्षाबंधन स्पेशल — भाई और बहन के लिए पर्सनलाइज्ड गिफ्ट कॉम्बो',
    defaultOfferDescription:
      'फोटो वाली राखी, नाम व फोटो वाला मग, कुशन और प्यारे गिफ्ट हैंपर्स पर खास रक्षाबंधन बचत।',
    defaultDiscountPercentage: 20,
    defaultCouponCode: 'RAKHI20',
    defaultCtaLabel: 'Shop Rakhi Gifts',
    symbolText: '🧵'
  },
  'durga-puja': {
    id: 'durga-puja',
    nameHindi: 'दुर्गा पूजा',
    nameEnglish: 'Durga Puja',
    greetingLine: 'शुभ नवरात्रि व दुर्गा पूजा • माँ दुर्गा की कृपा सदैव बनी रहे',
    animationLabel: 'सिंदूर आभा और उत्सव के फूल',
    primaryColor: '#b91c1c',
    secondaryColor: '#450a0a',
    accentColor: '#f59e0b',
    bannerGradient: 'linear-gradient(135deg, #450a0a 0%, #b91c1c 50%, #ca8a04 100%)',
    stripBgColor: '#7f1d1d',
    stripTextColor: '#fef2f2',
    badgeBgColor: '#dc2626',
    defaultOfferTitle: 'शुभ दुर्गा पूजा उत्सव — फैमिली गिफ्ट्स व प्रिंटिंग पर खास ऑफर',
    defaultOfferDescription:
      'नवरात्रि और दुर्गा पूजा के अवसर पर अपने प्रियजनों के लिए कस्टम फोटो फ्रेम, मग और टी-शर्ट पर विशेष छूट पाएं।',
    defaultDiscountPercentage: 20,
    defaultCouponCode: 'DURGA20',
    defaultCtaLabel: 'Shop Puja Specials',
    symbolText: '🌺'
  },
  eid: {
    id: 'eid',
    nameHindi: 'ईद',
    nameEnglish: 'Eid Mubarak',
    greetingLine: 'ईद मुबारक • खुशियों और मोहब्बत के साथ खास ईद तोहफे',
    animationLabel: 'चाँद-सितारे और सुनहरी रोशनी',
    primaryColor: '#047857',
    secondaryColor: '#064e3b',
    accentColor: '#fbbf24',
    bannerGradient: 'linear-gradient(135deg, #022c22 0%, #065f46 50%, #0f766e 100%)',
    stripBgColor: '#064e3b',
    stripTextColor: '#d1fae5',
    badgeBgColor: '#059669',
    defaultOfferTitle: 'ईद मुबारक स्पेशल ऑफर — प्रीमियम कस्टम गिफ्ट्स पर छूट!',
    defaultOfferDescription:
      'ईद के मौके पर नाम व फोटो वाले स्पेशल गिफ्ट बॉक्स, मग, की-रिंग और टी-शर्ट्स पर पाएं शानदार डिस्काउंट।',
    defaultDiscountPercentage: 20,
    defaultCouponCode: 'EID20',
    defaultCtaLabel: 'Shop Eid Gifts',
    symbolText: '🌙'
  },
  christmas: {
    id: 'christmas',
    nameHindi: 'क्रिसमस',
    nameEnglish: 'Christmas',
    greetingLine: 'Merry Christmas • खुशियों और सीक्रेट सांता गिफ्ट्स का त्योहार',
    animationLabel: 'बर्फ गिरने और सितारों का इफेक्ट',
    primaryColor: '#15803d',
    secondaryColor: '#991b1b',
    accentColor: '#ef4444',
    bannerGradient: 'linear-gradient(135deg, #052e16 0%, #14532d 48%, #991b1b 100%)',
    stripBgColor: '#14532d',
    stripTextColor: '#f0fdf4',
    badgeBgColor: '#dc2626',
    defaultOfferTitle: 'क्रिसमस विंटर सेल — सीक्रेट सांता & फोटो गिफ्ट्स पर छूट!',
    defaultOfferDescription:
      'क्रिसमस और विंटर सेलिब्रेशन के लिए कस्टम फोटो कुशन, मग, हुडीज और फ्रेम्स पर खास डिस्काउंट।',
    defaultDiscountPercentage: 20,
    defaultCouponCode: 'XMAS20',
    defaultCtaLabel: 'Shop Christmas Gifts',
    symbolText: '❄️'
  },
  'new-year': {
    id: 'new-year',
    nameHindi: 'न्यू ईयर',
    nameEnglish: 'New Year',
    greetingLine: 'Happy New Year • नए साल की नई यादें और शानदार ऑफर्स',
    animationLabel: 'सितारे और सेलिब्रेशन कॉन्फेटी',
    primaryColor: '#1d4ed8',
    secondaryColor: '#0f172a',
    accentColor: '#fbbf24',
    bannerGradient: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #9333ea 100%)',
    stripBgColor: '#1e1b4b',
    stripTextColor: '#fef08a',
    badgeBgColor: '#2563eb',
    defaultOfferTitle: 'न्यू ईयर ग्रैंड सेलिब्रेशन — नए साल के कस्टम गिफ्ट्स पर बचत!',
    defaultOfferDescription:
      'नए साल पर पर्सनलाइज्ड कैलेंडर फ्रेम, फोटो मग, डायरी/की-रिंग और टी-शर्ट्स पर विशेष न्यू ईयर ऑफर।',
    defaultDiscountPercentage: 25,
    defaultCouponCode: 'NEWYEAR25',
    defaultCtaLabel: 'Shop New Year Deals',
    symbolText: '🎉'
  },
  'makar-sankranti': {
    id: 'makar-sankranti',
    nameHindi: 'मकर संक्रांति',
    nameEnglish: 'Makar Sankranti',
    greetingLine: 'मकर संक्रांति व खिचड़ी पर्व की हार्दिक शुभकामनाएँ',
    animationLabel: 'रंग-बिरंगी पतंगें और सुनहरी किरणें',
    primaryColor: '#0369a1',
    secondaryColor: '#d97706',
    accentColor: '#f59e0b',
    bannerGradient: 'linear-gradient(135deg, #0c4a6e 0%, #0284c7 50%, #d97706 100%)',
    stripBgColor: '#075985',
    stripTextColor: '#fef3c7',
    badgeBgColor: '#ea580c',
    defaultOfferTitle: 'मकर संक्रांति स्पेशल सेल — हर ऑर्डर पर फेस्टिवल बचत!',
    defaultOfferDescription:
      'तिल-गुड़ और पतंगों के पावन पर्व पर फोटो फ्रेम्स, कस्टम गिफ्ट्स और प्रिंटेड प्रोडक्ट्स पर खास ऑफर।',
    defaultDiscountPercentage: 15,
    defaultCouponCode: 'SANKRANTI15',
    defaultCtaLabel: 'Shop Sankranti Deals',
    symbolText: '🪁'
  }
};

export const FESTIVAL_PRESET_LIST: FestivalThemePreset[] = FESTIVAL_IDS.map(
  (id) => FESTIVAL_PRESETS[id]
);

export const DEFAULT_FESTIVAL_SETTINGS: FestivalSettingsData = {
  enabled: false,
  mode: 'manual',
  activeFestivalId: 'diwali',
  startDate: '',
  endDate: '',
  animationsEnabled: true,
  bannerEnabled: true,
  bannerImage: '',
  offerTitle: FESTIVAL_PRESETS.diwali.defaultOfferTitle,
  offerDescription: FESTIVAL_PRESETS.diwali.defaultOfferDescription,
  discountPercentage: FESTIVAL_PRESETS.diwali.defaultDiscountPercentage,
  couponCode: FESTIVAL_PRESETS.diwali.defaultCouponCode,
  ctaLabel: FESTIVAL_PRESETS.diwali.defaultCtaLabel,
  featuredProductIds: []
};

export function getFestivalPreset(id?: string): FestivalThemePreset {
  if (id && id in FESTIVAL_PRESETS) {
    return FESTIVAL_PRESETS[id as FestivalId];
  }
  return FESTIVAL_PRESETS.diwali;
}

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isFestivalActiveNow(
  settings: FestivalSettingsData,
  referenceDate: Date = new Date()
): boolean {
  if (!settings.enabled) return false;
  if (settings.mode === 'manual') return true;
  const today = getLocalDateString(referenceDate);
  const hasStart = Boolean(settings.startDate && settings.startDate.trim());
  const hasEnd = Boolean(settings.endDate && settings.endDate.trim());
  if (!hasStart && !hasEnd) return false;
  if (hasStart && today < settings.startDate.trim()) return false;
  if (hasEnd && today > settings.endDate.trim()) return false;
  return true;
}
