export type ProductCategory =
  | 'photo-mugs'
  | 't-shirts'
  | 'cushions'
  | 'mobile-covers'
  | 'photo-frames'
  | 'key-rings'
  | 'pvc-cards'
  | 'personalized-gifts'
  | 'photo-printing'
  | 'printing-services'
  | (string & {});

export interface CategoryInfo {
  id: string;
  name: string;
  hindiName: string;
  slug: string;
  icon: string;
  description: string;
  image: string;
  itemCount: number;
}

export interface HeroBanner {
  id: string;
  kicker: string;
  title: string;
  highlight: string;
  subtitle: string;
  priceTag: string;
  image: string;
  imageAlt: string;
  categoryId: string;
  ctaLabel: string;
  isActive: boolean;
}

export interface ProductCustomizationOptions {
  allowImageUpload: boolean;
  allowText: boolean;
  allowColor: boolean;
  allowSize: boolean;
  colors?: string[];
  sizes?: string[];
  maxCharacters?: number;
  mockupTemplate: 'mug' | 'tshirt' | 'cushion' | 'frame' | 'phone' | 'general';
}

export type ProductStatus = 'Active' | 'Draft' | 'Out of Stock';

export interface Product {
  id: string;
  sku?: string;
  name: string;
  category: ProductCategory;
  categoryName: string;
  price: number;
  originalPrice?: number;
  costPrice?: number;
  rating: number;
  reviewCount: number;
  description: string;
  shortDescription: string;
  seoTitle?: string;
  image: string;
  additionalImages?: string[];
  isCustomizable: boolean;
  isFeatured?: boolean;
  isTrending?: boolean;
  isBestSeller?: boolean;
  isNew?: boolean;
  status?: ProductStatus;
  stock: number;
  lowStockThreshold?: number;
  viewCount?: number;
  customizationOptions?: ProductCustomizationOptions;
  tags: string[];
}

export interface CustomizationData {
  uploadedImageUrl?: string;
  uploadedImageName?: string;
  customText?: string;
  selectedColor?: string;
  selectedSize?: string;
  specialInstructions?: string;
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  quantity: number;
  customization?: CustomizationData;
  selectedColor?: string;
  selectedSize?: string;
}

export interface ShippingAddress {
  fullName: string;
  mobile: string;
  email?: string;
  houseAddress: string;
  villageTown: string;
  district: string;
  state: string;
  pinCode: string;
  deliveryType: 'delivery' | 'pickup';
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Order Placed'
  | 'Order Confirmed'
  | 'Processing'
  | 'In Design'
  | 'Design/Customization'
  | 'Printing'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled'
  | 'Returned';

export type InvoiceDesign = 'classic' | 'modern' | 'minimal';
export type ShippingLabelDesign = 'standard' | 'compact' | 'thermal-bold';
export type ShippingLabelFormat = 'A4' | '4x6';

export type InvoiceThemeCategory =
  | 'Classic Blue'
  | 'Premium Black & Gold'
  | 'Modern Minimal'
  | 'Corporate Business'
  | 'Royal Purple'
  | 'Green & White'
  | 'Red & White'
  | 'Gradient Modern'
  | 'Luxury Premium'
  | 'GST Business Invoice'
  | 'Creative Invoice'
  | 'Simple Professional';

export type InvoiceColorGroup =
  | 'Blue'
  | 'Black & Gold'
  | 'Neutral'
  | 'Purple'
  | 'Green'
  | 'Red'
  | 'Gradient'
  | 'Ivory & Bronze';

export type InvoiceThemeStyleTag =
  | 'Executive'
  | 'Minimal'
  | 'GST Tax'
  | 'Boutique'
  | 'Corporate'
  | 'Creative'
  | 'Sidebar'
  | 'Split'
  | 'Ribbon'
  | 'Bordered'
  | 'Compact';

export type InvoiceFontFamily =
  | 'Plus Jakarta Sans'
  | 'Outfit'
  | 'Playfair Display'
  | 'DM Sans'
  | 'Manrope'
  | 'Cormorant Garamond'
  | 'JetBrains Mono';

export type InvoiceHeaderStyle =
  | 'solid-banner'
  | 'gradient-banner'
  | 'top-accent-bar'
  | 'split-editorial'
  | 'centered-crest'
  | 'left-accent-rail'
  | 'double-rule'
  | 'minimal-clean'
  | 'framed-box'
  | 'corner-ribbon';

export type InvoiceBodyArchitecture =
  | 'standard'
  | 'left-brand-sidebar'
  | 'top-kpi-cards'
  | 'gst-ledger'
  | 'boutique-editorial'
  | 'compact-receipt';

export type InvoiceTableLayout =
  | 'striped'
  | 'bordered'
  | 'clean-hairline'
  | 'card-rows'
  | 'gst-detailed'
  | 'solid-header';

export type InvoiceHeaderPosition = 'top' | 'left-rail' | 'centered' | 'split';
export type InvoiceLogoPosition = 'left' | 'center' | 'right' | 'hidden';
export type InvoiceTitlePosition = 'right' | 'left' | 'center' | 'below-header';
export type InvoiceCustomerPosition = 'two-column' | 'stacked' | 'boxed-grid' | 'right-highlight';
export type InvoicePaymentLayout = 'inline-strip' | 'two-col-box' | 'right-card' | 'bottom-panel';
export type InvoiceFooterLayout = 'centered' | 'split-bars' | 'bordered-note' | 'accent-strip';
export type InvoiceSignaturePosition = 'left' | 'right' | 'center' | 'split-with-stamp';
export type InvoiceOrientation = 'portrait' | 'landscape';

export interface InvoiceThemeConfig {
  id: string;
  name: string;
  category: InvoiceThemeCategory;
  colorTag: InvoiceColorGroup;
  styleTag: InvoiceThemeStyleTag;
  description: string;
  isCustom?: boolean;
  baseThemeId?: string;
  popularityScore: number;
  createdOrder: number;

  // Colors
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  headerColor: string;
  headerTextColor: string;
  tableHeaderColor: string;
  tableHeaderTextColor: string;
  borderColor: string;
  footerColor: string;
  footerTextColor: string;
  accentTint: string;

  // Typography
  fontFamily: InvoiceFontFamily;
  fontSize: 'xs' | 'sm' | 'md' | 'lg';
  headingSize: 'sm' | 'md' | 'lg' | 'xl';
  textWeight: 'normal' | 'medium' | 'semibold' | 'bold';
  textAlignment: 'left' | 'center' | 'right';

  // Layout
  headerStyle: InvoiceHeaderStyle;
  bodyArchitecture: InvoiceBodyArchitecture;
  headerPosition: InvoiceHeaderPosition;
  logoPosition: InvoiceLogoPosition;
  titlePosition: InvoiceTitlePosition;
  customerPosition: InvoiceCustomerPosition;
  tableLayout: InvoiceTableLayout;
  paymentLayout: InvoicePaymentLayout;
  footerLayout: InvoiceFooterLayout;
  signaturePosition: InvoiceSignaturePosition;
  borderRadius: '0px' | '4px' | '10px' | '16px';
  borderStyle: 'solid' | 'double' | 'dashed';
  surfacePattern: 'none' | 'subtle-grid' | 'top-tint' | 'corner-glow' | 'sidebar-wash';
  orientation: InvoiceOrientation;

  // Dynamic Element Visibility
  showTaxGst: boolean;
  showBankDetails: boolean;
  showUpiDetails: boolean;
  showSocialIcons: boolean;
  showTerms: boolean;
  invoiceHeadingText?: string;
}

export interface DocumentSettingsSnapshot {
  ownerName: string;
  businessName: string;
  businessLogo?: string;
  warehouseAddress: string;
  mobileNumber: string;
  whatsappNumber: string;
  businessEmail?: string;
  businessWebsite?: string;
  gstNumber?: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankIfsc?: string;
  upiId?: string;
  defaultGstRate?: number;
  invoiceTerms?: string;
  socialInstagram?: string;
  socialFacebook?: string;
  socialYoutube?: string;
  invoiceDesign: InvoiceDesign;
  shippingLabelDesign: ShippingLabelDesign;
  shippingLabelFormat: ShippingLabelFormat;
  signatureImage?: string;
  stampImage?: string;
  invoiceFooter: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  customization?: CustomizationData;
}

export interface Order {
  id: string;
  date: string;
  invoiceNumber?: string;
  invoiceDate?: string;
  customerName: string;
  customerMobile: string;
  customerEmail?: string;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  paymentMethod: 'UPI' | 'COD' | 'Online Payment';
  paymentStatus: 'Pending' | 'Paid' | 'Refunded';
  trackingNumber?: string;
  whatsappOrdered?: boolean;
  createdAtMs?: number;
  customerSessionId?: string;
  verifiedMobile?: string;
  otpVerified?: boolean;
  orderVerificationToken?: string;
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  paymentMode?: 'test' | 'live' | 'unconfigured';
  documentSettingsSnapshot?: DocumentSettingsSnapshot;
  invoiceThemeId?: string;
  invoiceThemeSnapshot?: InvoiceThemeConfig;
  dueDate?: string;
  gstRate?: number;
  documentNotes?: string;
}

export interface Coupon {
  id?: string;
  code: string;
  discountPercentage: number;
  minOrderValue: number;
  minOrderAmount?: number;
  description: string;
  isActive?: boolean;
  expiresAt?: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  city?: string;
  createdAtMs: number;
}

export interface ProductReview {
  id: string;
  productId: string;
  productName: string;
  customerName: string;
  rating: number;
  comment: string;
  status: 'Pending' | 'Approved' | 'Hidden';
  adminReply?: string;
  createdAtMs: number;
}

export type AdminActivityType =
  | 'New Order Received'
  | 'New Customer Registered'
  | 'Product Added'
  | 'Product Updated'
  | 'Stock Updated'
  | 'Payment Received'
  | 'Order Delivered';

export interface AdminActivity {
  id: string;
  type: AdminActivityType;
  title: string;
  detail: string;
  amount?: number;
  refId?: string;
  createdAtMs: number;
}

export interface StoreSettingsData {
  timings: string;
  announcementText?: string;
  freeShippingThreshold: number;
  defaultShippingFee: number;
  lowStockThreshold: number;
  whatsappNumber: string;
  storePhone: string;
  storeAddress: string;
  ownerName?: string;
  businessName?: string;
  businessLogo?: string;
  warehouseAddress?: string;
  invoiceDesign?: InvoiceDesign;
  shippingLabelDesign?: ShippingLabelDesign;
  shippingLabelFormat?: ShippingLabelFormat;
  signatureImage?: string;
  stampImage?: string;
  invoiceFooter?: string;
  businessEmail?: string;
  businessWebsite?: string;
  gstNumber?: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankIfsc?: string;
  upiId?: string;
  defaultGstRate?: number;
  invoiceTerms?: string;
  socialInstagram?: string;
  socialFacebook?: string;
  socialYoutube?: string;
  defaultInvoiceThemeId?: string;
  defaultInvoiceTheme?: InvoiceThemeConfig;
  favoriteThemeIds?: string[];
  recentThemeIds?: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  email?: string;
  mobile: string;
  role: 'customer' | 'admin';
  savedAddresses: ShippingAddress[];
}

export type ActiveTab =
  | 'home'
  | 'shop'
  | 'categories'
  | 'product-detail'
  | 'custom-gifts'
  | 'offers'
  | 'track-order'
  | 'about-us'
  | 'contact'
  | 'cart'
  | 'checkout'
  | 'account'
  | 'admin';

export type AccountSubTab = 'profile' | 'orders' | 'wishlist' | 'addresses';

export interface PostLoginRedirectTarget {
  tab: ActiveTab;
  productId?: string;
  productName?: string;
  mode?: 'buy-now' | 'cart' | 'product';
}

export type AppTheme = 'ocean';

export type FestivalId =
  | 'dussehra'
  | 'diwali'
  | 'chhath-puja'
  | 'holi'
  | 'raksha-bandhan'
  | 'durga-puja'
  | 'eid'
  | 'christmas'
  | 'new-year'
  | 'makar-sankranti';

export type FestivalScheduleMode = 'auto' | 'manual';

export interface FestivalThemePreset {
  id: FestivalId;
  nameHindi: string;
  nameEnglish: string;
  greetingLine: string;
  animationLabel: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  bannerGradient: string;
  stripBgColor: string;
  stripTextColor: string;
  badgeBgColor: string;
  defaultOfferTitle: string;
  defaultOfferDescription: string;
  defaultDiscountPercentage: number;
  defaultCouponCode: string;
  defaultCtaLabel: string;
  symbolText: string;
}

export interface FestivalSettingsData {
  enabled: boolean;
  mode: FestivalScheduleMode;
  activeFestivalId: FestivalId;
  startDate: string;
  endDate: string;
  animationsEnabled: boolean;
  bannerEnabled: boolean;
  bannerImage?: string;
  offerTitle: string;
  offerDescription: string;
  discountPercentage: number;
  couponCode: string;
  ctaLabel: string;
  featuredProductIds: string[];
  updatedAt?: string;
}

