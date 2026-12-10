import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  limit,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
  Timestamp,
  increment,
  where
} from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  Product,
  ProductStatus,
  CartItem,
  Order,
  OrderStatus,
  Coupon,
  UserProfile,
  ActiveTab,
  AccountSubTab,
  CategoryInfo,
  HeroBanner,
  CustomizationData,
  OrderItem,
  CustomerRecord,
  ProductReview,
  AdminActivity,
  AdminActivityType,
  StoreSettingsData,
  PostLoginRedirectTarget,
  InvoiceThemeConfig,
  FestivalId,
  FestivalSettingsData,
  FestivalThemePreset
} from '../types';
import {
  INITIAL_COUPONS,
  CATEGORIES_DATA,
  INITIAL_BANNERS,
  normalizeBannerImageUrl,
  STORE_INFO
} from '../data/mockData';
import {
  DEFAULT_FESTIVAL_SETTINGS,
  FESTIVAL_IDS,
  getFestivalPreset,
  isFestivalActiveNow
} from '../data/festivalThemes';
import {
  BUILT_IN_INVOICE_THEMES,
  DEFAULT_INVOICE_THEME,
  getBuiltInThemeById,
  sanitizeInvoiceThemeConfig
} from '../data/invoiceThemes';
import {
  db,
  auth,
  isAuthorizedAdminUser,
  signInAdminWithGoogle,
  signOutFirebase,
  testFirestoreConnection,
  handleFirestoreError,
  logFirestoreError,
  OperationType
} from '../firebase';
import {
  DEFAULT_INVOICE_FOOTER,
  DEFAULT_INVOICE_TERMS,
  buildDocumentSettingsFromStore
} from '../utils/documentPdf';
import { apiUrl, API_FETCH_CREDENTIALS } from '../utils/api';

const TAB_TO_PATH: Record<ActiveTab, string> = {
  home: '/',
  shop: '/shop',
  categories: '/categories',
  'product-detail': '/product',
  'custom-gifts': '/custom-gifts',
  offers: '/offers',
  'track-order': '/track-order',
  'about-us': '/about-us',
  contact: '/contact',
  cart: '/cart',
  checkout: '/checkout',
  account: '/account',
  admin: '/admin'
};

const PATH_TO_TAB: Record<string, ActiveTab> = Object.entries(TAB_TO_PATH).reduce(
  (acc, [tab, p]) => {
    acc[p] = tab as ActiveTab;
    return acc;
  },
  {} as Record<string, ActiveTab>
);

function parseRouteFromLocation(): { tab: ActiveTab; productId: string | null } {
  if (typeof window === 'undefined') {
    return { tab: 'home', productId: null };
  }
  const params = new URLSearchParams(window.location.search);
  const productParam = params.get('product');
  if (productParam) {
    return { tab: 'product-detail', productId: productParam };
  }
  const cleanPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const matchedTab = PATH_TO_TAB[cleanPath] || 'home';
  return { tab: matchedTab, productId: null };
}

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

export interface OrderTrackingInfo {
  orderId: string;
  date: string;
  status: OrderStatus;
  trackingNumber?: string;
  itemSummary: string;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  citySummary?: string;
}

const LEGACY_DEMO_PRODUCT_IDS = new Set([
  'prod-01', 'prod-02', 'prod-03', 'prod-04', 'prod-05', 'prod-06', 'prod-07', 'prod-08',
  'prod-09', 'prod-10', 'prod-11', 'prod-12', 'prod-13', 'prod-14', 'prod-15', 'prod-16'
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefined(item)) as unknown as T;
  }
  if (isPlainObject(value)) {
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        cleaned[k] = stripUndefined(v);
      }
    }
    return cleaned as T;
  }
  return value;
}

function getTimeMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    const parsed = Date.parse(val);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

interface AppContextType {
  // Store Settings
  storeTimings: string;
  updateStoreTimings: (timings: string) => Promise<void>;
  storeSettings: StoreSettingsData;
  updateStoreSettings: (updates: Partial<StoreSettingsData>) => Promise<boolean>;

  // Festival Theme & Offer Management
  festivalSettings: FestivalSettingsData;
  activeFestivalPreset: FestivalThemePreset;
  isFestivalThemeActive: boolean;
  userFestivalAnimationEnabled: boolean;
  effectiveFestivalAnimationsEnabled: boolean;
  toggleUserFestivalAnimation: () => void;
  updateFestivalSettings: (nextSettings: FestivalSettingsData) => Promise<boolean>;

  // Firebase Auth & Sync State
  firebaseUser: User | null;
  isAuthReady: boolean;
  isCloudAdminReady: boolean;
  isCompletingAdminRecovery: boolean;
  setIsCompletingAdminRecovery: (completing: boolean) => void;
  isProductsLoading: boolean;
  connectAdminCloudSync: () => Promise<boolean>;
  disconnectAdminCloudSync: () => Promise<void>;

  // Products
  products: Product[];
  lastProductError: string | null;
  clearProductError: () => void;
  addProduct: (product: Omit<Product, 'id'>) => Promise<boolean>;
  duplicateProduct: (product: Product) => Promise<boolean>;
  bulkAddProducts: (items: Omit<Product, 'id'>[]) => Promise<number>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<boolean>;
  trackProductView: (id: string) => void;

  // Categories
  categories: CategoryInfo[];
  addCategory: (category: Omit<CategoryInfo, 'id' | 'slug'>) => Promise<boolean>;
  updateCategory: (id: string, updates: Partial<CategoryInfo>) => Promise<boolean>;
  deleteCategory: (id: string) => Promise<boolean>;

  // Hero Banners
  banners: HeroBanner[];
  addBanner: (banner: Omit<HeroBanner, 'id'>) => Promise<boolean>;
  updateBanner: (id: string, updates: Partial<HeroBanner>) => Promise<boolean>;
  deleteBanner: (id: string) => Promise<boolean>;

  // Cart & Direct Buy Now Checkout
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'id'>) => void;
  updateCartQuantity: (id: string, delta: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
  directCheckoutItem: CartItem | null;
  setDirectCheckoutItem: (item: CartItem | null) => void;
  startBuyNow: (
    product: Product,
    options?: {
      quantity?: number;
      selectedColor?: string;
      selectedSize?: string;
      customization?: CustomizationData;
    }
  ) => void;
  proceedToCheckout: (fromCart?: boolean) => boolean;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;

  // Orders
  orders: Order[];
  createOrder: (orderData: Omit<Order, 'id' | 'date'> & { paymentProofToken?: string }) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus, trackingNumber?: string) => Promise<boolean>;
  updateOrderDetails: (
    orderId: string,
    updates: {
      status?: OrderStatus;
      paymentStatus?: 'Pending' | 'Paid' | 'Refunded';
      trackingNumber?: string;
    }
  ) => Promise<boolean>;
  deleteOrder: (orderId: string) => Promise<boolean>;
  lookupOrderTracking: (orderId: string) => Promise<OrderTrackingInfo | null>;

  // Invoice Theme Studio
  customInvoiceThemes: InvoiceThemeConfig[];
  allInvoiceThemes: InvoiceThemeConfig[];
  activeDefaultTheme: InvoiceThemeConfig;
  setDefaultInvoiceTheme: (theme: InvoiceThemeConfig) => Promise<boolean>;
  saveCustomInvoiceTheme: (theme: InvoiceThemeConfig) => Promise<boolean>;
  deleteCustomInvoiceTheme: (themeId: string) => Promise<boolean>;
  toggleFavoriteTheme: (themeId: string) => Promise<void>;
  recordRecentTheme: (themeId: string) => Promise<void>;
  updateOrderInvoiceDetails: (
    orderId: string,
    payload: {
      theme?: InvoiceThemeConfig;
      invoiceNumber?: string;
      invoiceDate?: string;
      dueDate?: string;
      gstRate?: number;
      documentNotes?: string;
    }
  ) => Promise<boolean>;

  // Coupons
  coupons: Coupon[];
  addCoupon: (coupon: Omit<Coupon, 'id'>) => Promise<boolean>;
  toggleCouponStatus: (id: string, isActive: boolean) => Promise<boolean>;
  deleteCoupon: (idOrCode: string) => Promise<boolean>;
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;

  // Admin Operations Data (Real Firestore Collections)
  cloudCustomers: CustomerRecord[];
  reviews: ProductReview[];
  submitReview: (review: {
    productId: string;
    productName: string;
    customerName: string;
    rating: number;
    comment: string;
    status?: 'Pending' | 'Approved' | 'Hidden';
  }) => Promise<boolean>;
  updateReviewStatus: (
    id: string,
    updates: { status?: 'Pending' | 'Approved' | 'Hidden'; adminReply?: string }
  ) => Promise<boolean>;
  deleteReview: (id: string) => Promise<boolean>;
  adminActivities: AdminActivity[];

  // Auth / User (Existing Mobile OTP Account System Preserved + Checkout Security)
  user: UserProfile | null;
  customerAuthToken: string | null;
  isCustomerAuthenticated: boolean;
  isCustomerSessionChecking: boolean;
  postLoginRedirect: PostLoginRedirectTarget | null;
  clearPostLoginRedirect: () => void;
  registeredUsers: UserProfile[];
  findRegisteredUser: (mobile: string) => UserProfile | undefined;
  login: (
    mobile: string,
    name?: string,
    authSession?: { token: string; sessionId: string }
  ) => void;
  logout: () => Promise<void>;
  updateUserProfile: (updates: Partial<UserProfile>) => void;

  // Navigation & Modals
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  accountSubTab: AccountSubTab;
  setAccountSubTab: (sub: AccountSubTab) => void;
  openWishlist: () => void;
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
  customizerProduct: Product | null;
  setCustomizerProduct: (p: Product | null) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (p: Product | null) => void;

  // Search & Filter
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategoryFilter: string;
  setSelectedCategoryFilter: (cat: string) => void;

  // Toasts
  toasts: Toast[];
  addToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  removeToast: (id: string) => void;

  // WhatsApp Integration
  getProductUrl: (productId: string) => string;
  openProductWhatsApp: (
    product: Product,
    options?: {
      quantity?: number;
      selectedColor?: string;
      selectedSize?: string;
      customizationSummary?: string;
    }
  ) => void;
  sendWhatsAppOrder: (details: {
    customerName?: string;
    productName: string;
    quantity: number;
    customizationSummary?: string;
    totalAmount: number;
    address?: string;
    productUrl?: string;
  }) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [storeTimings, setStoreTimings] = useState<string>(STORE_INFO.timings);
  const [storeSettings, setStoreSettings] = useState<StoreSettingsData>({
    timings: STORE_INFO.timings,
    announcementText: 'Free Delivery on orders ₹499+ across Rajpur, Rohtas & Bihar!',
    freeShippingThreshold: 499,
    defaultShippingFee: 49,
    lowStockThreshold: 10,
    whatsappNumber: STORE_INFO.whatsapp,
    storePhone: STORE_INFO.phone,
    storeAddress: STORE_INFO.address,
    ownerName: STORE_INFO.owner,
    businessName: STORE_INFO.name,
    businessLogo: STORE_INFO.logo,
    warehouseAddress: STORE_INFO.address,
    invoiceDesign: 'classic',
    shippingLabelDesign: 'standard',
    shippingLabelFormat: '4x6',
    invoiceFooter: DEFAULT_INVOICE_FOOTER,
    businessEmail: STORE_INFO.email,
    businessWebsite: 'https://klassyprint.in',
    upiId: `${STORE_INFO.phone}@upi`,
    defaultGstRate: 0,
    invoiceTerms: DEFAULT_INVOICE_TERMS,
    socialInstagram: '@klassyprint',
    socialFacebook: 'Klassy Print Rajpur',
    defaultInvoiceThemeId: DEFAULT_INVOICE_THEME.id,
    defaultInvoiceTheme: DEFAULT_INVOICE_THEME,
    favoriteThemeIds: ['kyg-blue-01'],
    recentThemeIds: ['kyg-blue-01']
  });

  // Firebase Auth State
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState<boolean>(false);
  const [isCompletingAdminRecovery, setIsCompletingAdminRecovery] = useState<boolean>(false);
  const isCloudAdminReady = isAuthorizedAdminUser(firebaseUser);

  // Catalog & Store State (Live from Firestore — ZERO demo products)
  const [products, setProducts] = useState<Product[]>([]);
  const [lastProductError, setLastProductError] = useState<string | null>(null);
  const [isProductsLoading, setIsProductsLoading] = useState<boolean>(true);
  const clearProductError = useCallback(() => setLastProductError(null), []);
  const [categories, setCategories] = useState<CategoryInfo[]>(CATEGORIES_DATA);
  const [banners, setBanners] = useState<HeroBanner[]>(INITIAL_BANNERS);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cloudCustomers, setCloudCustomers] = useState<CustomerRecord[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [adminActivities, setAdminActivities] = useState<AdminActivity[]>([]);
  const [customInvoiceThemes, setCustomInvoiceThemes] = useState<InvoiceThemeConfig[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  // Festival Theme & Offer State (Real-time Firestore sync + User animation toggle)
  const [festivalSettings, setFestivalSettings] = useState<FestivalSettingsData>(
    DEFAULT_FESTIVAL_SETTINGS
  );
  const [festivalClockTick, setFestivalClockTick] = useState<number>(() => Date.now());
  const [userFestivalAnimationEnabled, setUserFestivalAnimationEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('klassy_festival_animations_pref');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  // Customer Direct Buy Now Item (bypasses Cart completely)
  const [directCheckoutItem, setDirectCheckoutItem] = useState<CartItem | null>(null);

  // Local Customer Orders Cache (for non-admin shoppers viewing their own recently placed orders)
  const [myLocalOrders, setMyLocalOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem('klassy_my_orders');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore invalid storage
    }
    return [];
  });

  // Cart (persisted locally across refreshes with legacy demo items filtered)
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('klassy_cart_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter(
            (item: unknown) =>
              typeof item === 'object' &&
              item !== null &&
              'productId' in item &&
              !LEGACY_DEMO_PRODUCT_IDS.has(String((item as CartItem).productId))
          );
        }
      }
    } catch {
      // ignore invalid storage
    }
    return [];
  });

  // Wishlist (empty by default — never seeded with demo prod-01/prod-06)
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('klassy_wishlist');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((id: unknown) => typeof id === 'string' && !LEGACY_DEMO_PRODUCT_IDS.has(id));
        }
      }
    } catch {
      // ignore invalid storage
    }
    return [];
  });

  // Registered Customers List (Existing OTP flow preserved)
  const [registeredUsers, setRegisteredUsers] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem('klassy_registered_customers');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error(e);
      }
    }
    return [];
  });

  // Customer Auth Session (Strictly memory-held Bearer token; never stored in localStorage)
  const [user, setUser] = useState<UserProfile | null>(null);
  const [customerAuthToken, setCustomerAuthToken] = useState<string | null>(null);
  const [customerSessionId, setCustomerSessionId] = useState<string | null>(null);
  const [isCustomerSessionChecking, setIsCustomerSessionChecking] = useState<boolean>(true);
  const [postLoginRedirect, setPostLoginRedirect] = useState<PostLoginRedirectTarget | null>(null);
  const syncedCustomerSessionsRef = React.useRef<Set<string>>(new Set());

  const isCustomerAuthenticated = Boolean(user && customerAuthToken && customerSessionId);

  const clearPostLoginRedirect = useCallback(() => {
    setPostLoginRedirect(null);
  }, []);

  // Navigation State — read clean path & deep-link ?product=<id> on startup so refreshes preserve page
  const isPopStateNavRef = React.useRef<boolean>(false);
  const [activeTab, setActiveTabState] = useState<ActiveTab>(() => parseRouteFromLocation().tab);
  const [accountSubTab, setAccountSubTab] = useState<AccountSubTab>('orders');
  const [selectedProductId, setSelectedProductIdState] = useState<string | null>(
    () => parseRouteFromLocation().productId
  );
  const [customizerProduct, setCustomizerProduct] = useState<Product | null>(null);
  const [quickViewProduct, setQuickViewProductState] = useState<Product | null>(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  // Toasts
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message: string, type: 'success' | 'info' | 'error' = 'success') => {
      const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        removeToast(id);
      }, 3800);
    },
    [removeToast]
  );

  // Purge legacy localStorage demo caches & verify server-backed HttpOnly customer session on boot
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    localStorage.removeItem('klassy_dark_mode');
    localStorage.removeItem('klassy_products');
    localStorage.removeItem('klassy_orders');
    localStorage.removeItem('klassy_cart');
    localStorage.removeItem('klassy_categories');
    localStorage.removeItem('klassy_banners');
    localStorage.removeItem('klassy_coupons');
    localStorage.removeItem('klassy_auth_user');
    void testFirestoreConnection();

    let cancelled = false;
    fetch(apiUrl('/api/customer-auth/session'), {
      method: 'GET',
      credentials: API_FETCH_CREDENTIALS
    })
      .then(async (res) => {
        if (!res.ok) return null;
        return res.json();
      })
      .then((data) => {
        if (cancelled || !data || !data.authenticated || !data.token || !data.sessionId || !data.mobile) {
          return;
        }
        const cleanMobile = String(data.mobile).replace(/\D/g, '');
        const existing = registeredUsers.find(
          (u) => u.mobile.replace(/\D/g, '') === cleanMobile
        );
        const restoredUser: UserProfile = existing || {
          id: `user-${cleanMobile}`,
          name: String(data.name || `Customer ${cleanMobile.slice(-4)}`),
          mobile: cleanMobile,
          role: 'customer',
          savedAddresses: [
            {
              fullName: String(data.name || `Customer ${cleanMobile.slice(-4)}`),
              mobile: cleanMobile,
              houseAddress: 'Main Road',
              villageTown: 'Rajpur',
              district: 'Rohtas',
              state: 'Bihar',
              pinCode: '802219',
              deliveryType: 'delivery'
            }
          ]
        };
        setUser(restoredUser);
        setCustomerAuthToken(String(data.token));
        setCustomerSessionId(String(data.sessionId));
      })
      .catch(() => {
        // Unauthenticated or offline
      })
      .finally(() => {
        if (!cancelled) {
          setIsCustomerSessionChecking(false);
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync URL with activeTab & selectedProductId and handle browser Back/Forward
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isPopStateNavRef.current) {
      isPopStateNavRef.current = false;
      return;
    }
    const targetPath = TAB_TO_PATH[activeTab] || '/';
    const nextUrl =
      activeTab === 'product-detail' && selectedProductId
        ? `${targetPath}?product=${encodeURIComponent(selectedProductId)}`
        : targetPath;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (currentUrl !== nextUrl) {
      window.history.pushState({ tab: activeTab, productId: selectedProductId }, '', nextUrl);
    }
  }, [activeTab, selectedProductId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      const parsed = parseRouteFromLocation();
      isPopStateNavRef.current = true;
      setSelectedProductIdState(parsed.productId);
      setActiveTabState(parsed.tab);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      setFirebaseUser(fbUser);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Real-time Firestore listener: Products (Single source of truth across all devices)
  useEffect(() => {
    const q = query(collection(db, 'products'), limit(100));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const loaded: Product[] = [];
        const timestamps = new Map<string, number>();

        snapshot.forEach((docSnap) => {
          if (LEGACY_DEMO_PRODUCT_IDS.has(docSnap.id)) return;
          const raw = docSnap.data();
          timestamps.set(docSnap.id, getTimeMillis(raw.createdAt));
          loaded.push({
            id: docSnap.id,
            sku: raw.sku ? String(raw.sku) : undefined,
            name: String(raw.name || ''),
            category: String(raw.category || 'personalized-gifts'),
            categoryName: String(raw.categoryName || 'Gifts'),
            price: Number(raw.price || 0),
            originalPrice: typeof raw.originalPrice === 'number' ? raw.originalPrice : undefined,
            costPrice: typeof raw.costPrice === 'number' ? raw.costPrice : undefined,
            rating: Number(raw.rating ?? 4.9),
            reviewCount: Number(raw.reviewCount ?? 0),
            description: String(raw.description || ''),
            shortDescription: String(raw.shortDescription || ''),
            seoTitle: raw.seoTitle ? String(raw.seoTitle) : undefined,
            image: String(raw.image || ''),
            additionalImages: Array.isArray(raw.additionalImages) ? raw.additionalImages : undefined,
            isCustomizable: Boolean(raw.isCustomizable),
            isFeatured: Boolean(raw.isFeatured),
            isTrending: Boolean(raw.isTrending),
            isBestSeller: Boolean(raw.isBestSeller),
            isNew: Boolean(raw.isNew),
            status: (raw.status as ProductStatus) || (Number(raw.stock ?? 0) === 0 ? 'Out of Stock' : 'Active'),
            stock: Number(raw.stock ?? 0),
            lowStockThreshold: typeof raw.lowStockThreshold === 'number' ? raw.lowStockThreshold : 10,
            viewCount: Number(raw.viewCount ?? 0),
            customizationOptions: raw.customizationOptions,
            tags: Array.isArray(raw.tags) ? raw.tags : []
          });
        });

        loaded.sort((a, b) => (timestamps.get(b.id) || 0) - (timestamps.get(a.id) || 0));
        setProducts(loaded);
        setIsProductsLoading(false);
      },
      (error) => {
        setIsProductsLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    );

    return () => unsubscribe();
  }, []);

  // One-time auto-cleanup if any legacy demo product docs exist in Firestore when Admin signs in
  useEffect(() => {
    if (!isCloudAdminReady) return;
    const purgeLegacyDemoDocs = async () => {
      try {
        const snap = await getDocs(query(collection(db, 'products'), limit(100)));
        const deletes: Promise<void>[] = [];
        snap.forEach((docSnap) => {
          if (LEGACY_DEMO_PRODUCT_IDS.has(docSnap.id)) {
            deletes.push(deleteDoc(doc(db, 'products', docSnap.id)));
          }
        });
        if (deletes.length > 0) {
          await Promise.all(deletes);
        }
      } catch (err) {
        console.warn('Demo cleanup skipped:', err);
      }
    };
    void purgeLegacyDemoDocs();
  }, [isCloudAdminReady]);

  // Real-time Firestore listener: Categories
  useEffect(() => {
    const q = query(collection(db, 'categories'), limit(100));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          setCategories(CATEGORIES_DATA);
          return;
        }
        const loaded: CategoryInfo[] = snapshot.docs.map((docSnap) => {
          const raw = docSnap.data();
          return {
            id: docSnap.id,
            name: String(raw.name || ''),
            hindiName: String(raw.hindiName || ''),
            slug: String(raw.slug || docSnap.id),
            icon: String(raw.icon || '🎁'),
            description: String(raw.description || ''),
            image: String(raw.image || ''),
            itemCount: Number(raw.itemCount ?? 0)
          };
        });
        setCategories(loaded);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'categories');
      }
    );
    return () => unsubscribe();
  }, []);

  // Real-time Firestore listener: Banners
  useEffect(() => {
    const q = query(collection(db, 'banners'), limit(50));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          setBanners(INITIAL_BANNERS);
          return;
        }
        const loaded: HeroBanner[] = snapshot.docs.map((docSnap) => {
          const raw = docSnap.data();
          return {
            id: docSnap.id,
            kicker: String(raw.kicker || ''),
            title: String(raw.title || ''),
            highlight: String(raw.highlight || ''),
            subtitle: String(raw.subtitle || ''),
            priceTag: String(raw.priceTag || ''),
            image: normalizeBannerImageUrl(String(raw.image || '')),
            imageAlt: String(raw.imageAlt || ''),
            categoryId: String(raw.categoryId || 'all'),
            ctaLabel: String(raw.ctaLabel || 'Shop Now'),
            isActive: Boolean(raw.isActive ?? true)
          };
        });
        setBanners(loaded);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'banners');
      }
    );
    return () => unsubscribe();
  }, []);

  // Real-time Firestore listener: Coupons
  useEffect(() => {
    const q = query(collection(db, 'coupons'), limit(50));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          setCoupons(INITIAL_COUPONS);
          return;
        }
        const loaded: Coupon[] = snapshot.docs.map((docSnap) => {
          const raw = docSnap.data();
          const minVal = Number(raw.minOrderValue ?? raw.minOrderAmount ?? 0);
          return {
            id: docSnap.id,
            code: String(raw.code || ''),
            discountPercentage: Number(raw.discountPercentage || 0),
            minOrderValue: minVal,
            minOrderAmount: minVal,
            description: String(raw.description || ''),
            isActive: Boolean(raw.isActive ?? true),
            expiresAt: raw.expiresAt ? String(raw.expiresAt) : undefined
          };
        });
        setCoupons(loaded);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'coupons');
      }
    );
    return () => unsubscribe();
  }, []);

  // Real-time Firestore listener: Store Settings
  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, 'storeSettings', 'general'),
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (typeof data?.timings === 'string') {
            setStoreTimings(data.timings);
          }
          setStoreSettings((prev) => ({
            timings: typeof data?.timings === 'string' ? data.timings : prev.timings,
            announcementText:
              typeof data?.announcementText === 'string'
                ? data.announcementText
                : prev.announcementText,
            freeShippingThreshold:
              typeof data?.freeShippingThreshold === 'number'
                ? data.freeShippingThreshold
                : prev.freeShippingThreshold,
            defaultShippingFee:
              typeof data?.defaultShippingFee === 'number'
                ? data.defaultShippingFee
                : prev.defaultShippingFee,
            lowStockThreshold:
              typeof data?.lowStockThreshold === 'number'
                ? data.lowStockThreshold
                : prev.lowStockThreshold,
            whatsappNumber:
              typeof data?.whatsappNumber === 'string' ? data.whatsappNumber : prev.whatsappNumber,
            storePhone:
              typeof data?.storePhone === 'string' ? data.storePhone : prev.storePhone,
            storeAddress:
              typeof data?.storeAddress === 'string' ? data.storeAddress : prev.storeAddress,
            ownerName:
              typeof data?.ownerName === 'string' ? data.ownerName : prev.ownerName,
            businessName:
              typeof data?.businessName === 'string' ? data.businessName : prev.businessName,
            businessLogo:
              typeof data?.businessLogo === 'string' && data.businessLogo.trim()
                ? data.businessLogo
                : prev.businessLogo || STORE_INFO.logo,
            warehouseAddress:
              typeof data?.warehouseAddress === 'string'
                ? data.warehouseAddress
                : typeof data?.storeAddress === 'string'
                ? data.storeAddress
                : prev.warehouseAddress,
            invoiceDesign:
              data?.invoiceDesign === 'classic' ||
              data?.invoiceDesign === 'modern' ||
              data?.invoiceDesign === 'minimal'
                ? data.invoiceDesign
                : prev.invoiceDesign,
            shippingLabelDesign:
              data?.shippingLabelDesign === 'standard' ||
              data?.shippingLabelDesign === 'compact' ||
              data?.shippingLabelDesign === 'thermal-bold'
                ? data.shippingLabelDesign
                : prev.shippingLabelDesign,
            shippingLabelFormat:
              data?.shippingLabelFormat === 'A4' || data?.shippingLabelFormat === '4x6'
                ? data.shippingLabelFormat
                : prev.shippingLabelFormat,
            signatureImage:
              typeof data?.signatureImage === 'string'
                ? data.signatureImage
                : prev.signatureImage,
            stampImage:
              typeof data?.stampImage === 'string' ? data.stampImage : prev.stampImage,
            invoiceFooter:
              typeof data?.invoiceFooter === 'string' ? data.invoiceFooter : prev.invoiceFooter,
            businessEmail:
              typeof data?.businessEmail === 'string' ? data.businessEmail : prev.businessEmail,
            businessWebsite:
              typeof data?.businessWebsite === 'string'
                ? data.businessWebsite
                : prev.businessWebsite,
            gstNumber:
              typeof data?.gstNumber === 'string' ? data.gstNumber : prev.gstNumber,
            bankName: typeof data?.bankName === 'string' ? data.bankName : prev.bankName,
            bankAccountNumber:
              typeof data?.bankAccountNumber === 'string'
                ? data.bankAccountNumber
                : prev.bankAccountNumber,
            bankIfsc: typeof data?.bankIfsc === 'string' ? data.bankIfsc : prev.bankIfsc,
            upiId: typeof data?.upiId === 'string' ? data.upiId : prev.upiId,
            defaultGstRate:
              typeof data?.defaultGstRate === 'number'
                ? data.defaultGstRate
                : prev.defaultGstRate,
            invoiceTerms:
              typeof data?.invoiceTerms === 'string' ? data.invoiceTerms : prev.invoiceTerms,
            socialInstagram:
              typeof data?.socialInstagram === 'string'
                ? data.socialInstagram
                : prev.socialInstagram,
            socialFacebook:
              typeof data?.socialFacebook === 'string' ? data.socialFacebook : prev.socialFacebook,
            socialYoutube:
              typeof data?.socialYoutube === 'string' ? data.socialYoutube : prev.socialYoutube,
            defaultInvoiceThemeId:
              typeof data?.defaultInvoiceThemeId === 'string'
                ? data.defaultInvoiceThemeId
                : prev.defaultInvoiceThemeId,
            defaultInvoiceTheme: isPlainObject(data?.defaultInvoiceTheme)
              ? sanitizeInvoiceThemeConfig(
                  data.defaultInvoiceTheme as unknown as InvoiceThemeConfig
                )
              : prev.defaultInvoiceTheme,
            favoriteThemeIds: Array.isArray(data?.favoriteThemeIds)
              ? (data.favoriteThemeIds as string[])
              : prev.favoriteThemeIds,
            recentThemeIds: Array.isArray(data?.recentThemeIds)
              ? (data.recentThemeIds as string[])
              : prev.recentThemeIds
          }));
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'storeSettings/general');
      }
    );
    return () => unsubscribe();
  }, []);

  // Real-time Firestore listener: Festival Special Theme & Offer Settings
  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, 'festivalSettings', 'current'),
      (docSnap) => {
        if (!docSnap.exists()) {
          setFestivalSettings(DEFAULT_FESTIVAL_SETTINGS);
          return;
        }
        const raw = docSnap.data();
        const rawFestivalId = String(raw?.activeFestivalId || 'diwali');
        const safeFestivalId: FestivalId = FESTIVAL_IDS.includes(rawFestivalId as FestivalId)
          ? (rawFestivalId as FestivalId)
          : 'diwali';
        const preset = getFestivalPreset(safeFestivalId);

        setFestivalSettings({
          enabled: Boolean(raw?.enabled),
          mode: raw?.mode === 'auto' ? 'auto' : 'manual',
          activeFestivalId: safeFestivalId,
          startDate: typeof raw?.startDate === 'string' ? raw.startDate : '',
          endDate: typeof raw?.endDate === 'string' ? raw.endDate : '',
          animationsEnabled:
            typeof raw?.animationsEnabled === 'boolean' ? raw.animationsEnabled : true,
          bannerEnabled: typeof raw?.bannerEnabled === 'boolean' ? raw.bannerEnabled : true,
          bannerImage: typeof raw?.bannerImage === 'string' ? raw.bannerImage : '',
          offerTitle:
            typeof raw?.offerTitle === 'string' && raw.offerTitle.trim()
              ? raw.offerTitle
              : preset.defaultOfferTitle,
          offerDescription:
            typeof raw?.offerDescription === 'string' && raw.offerDescription.trim()
              ? raw.offerDescription
              : preset.defaultOfferDescription,
          discountPercentage:
            typeof raw?.discountPercentage === 'number' && Number.isFinite(raw.discountPercentage)
              ? Math.max(0, Math.min(95, raw.discountPercentage))
              : preset.defaultDiscountPercentage,
          couponCode:
            typeof raw?.couponCode === 'string'
              ? raw.couponCode
              : preset.defaultCouponCode,
          ctaLabel:
            typeof raw?.ctaLabel === 'string' && raw.ctaLabel.trim()
              ? raw.ctaLabel
              : preset.defaultCtaLabel,
          featuredProductIds: Array.isArray(raw?.featuredProductIds)
            ? raw.featuredProductIds.map((id) => String(id)).slice(0, 24)
            : []
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'festivalSettings/current');
      }
    );
    return () => unsubscribe();
  }, []);

  // Re-evaluate auto festival schedule every minute so date boundary changes apply live
  useEffect(() => {
    const timer = setInterval(() => {
      setFestivalClockTick(Date.now());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Real-time Firestore listener: Custom Invoice Themes (Admin Theme Studio)
  useEffect(() => {
    if (!isCloudAdminReady) {
      setCustomInvoiceThemes([]);
      return;
    }
    const q = query(collection(db, 'invoiceThemes'), limit(100));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const loaded: InvoiceThemeConfig[] = snapshot.docs.map((docSnap) => {
          const raw = docSnap.data();
          return sanitizeInvoiceThemeConfig({
            ...(raw as Partial<InvoiceThemeConfig>),
            id: docSnap.id,
            name: String(raw.name || 'Custom Theme'),
            isCustom: true
          });
        });
        loaded.sort((a, b) => (b.createdOrder || 0) - (a.createdOrder || 0));
        setCustomInvoiceThemes(loaded);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'invoiceThemes');
      }
    );
    return () => unsubscribe();
  }, [isCloudAdminReady]);

  // Real-time Firestore listener: Orders (Strictly Admin-only on Firestore per PII rules; customers see their own session orders)
  useEffect(() => {
    if (!isCloudAdminReady) {
      if (!user) {
        setOrders([]);
        return;
      }
      const userDigits = user.mobile.replace(/\D/g, '').slice(-10);
      setOrders(
        myLocalOrders.filter(
          (o) => (o.verifiedMobile || o.customerMobile || '').replace(/\D/g, '').slice(-10) === userDigits
        )
      );
      return;
    }

    const q = query(collection(db, 'orders'), limit(200));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const timestamps = new Map<string, number>();
        const loaded: Order[] = snapshot.docs.map((docSnap) => {
          const raw = docSnap.data();
          const createdMs = getTimeMillis(raw.createdAt) || Date.parse(String(raw.date || '')) || 0;
          timestamps.set(docSnap.id, createdMs);
          return {
            id: docSnap.id,
            date: String(raw.date || new Date().toISOString().split('T')[0]),
            invoiceNumber: raw.invoiceNumber ? String(raw.invoiceNumber) : undefined,
            invoiceDate: raw.invoiceDate ? String(raw.invoiceDate) : undefined,
            customerName: String(raw.customerName || ''),
            customerMobile: String(raw.customerMobile || ''),
            customerEmail: raw.customerEmail ? String(raw.customerEmail) : undefined,
            shippingAddress: raw.shippingAddress,
            items: Array.isArray(raw.items) ? raw.items : [],
            subtotal: Number(raw.subtotal ?? 0),
            discount: Number(raw.discount ?? 0),
            shipping: Number(raw.shipping ?? 0),
            total: Number(raw.total ?? 0),
            status: (raw.status as OrderStatus) || 'Pending',
            paymentMethod: raw.paymentMethod || 'COD',
            paymentStatus: raw.paymentStatus || 'Pending',
            trackingNumber: raw.trackingNumber ? String(raw.trackingNumber) : undefined,
            whatsappOrdered: Boolean(raw.whatsappOrdered),
            razorpayPaymentId: raw.razorpayPaymentId ? String(raw.razorpayPaymentId) : undefined,
            razorpayOrderId: raw.razorpayOrderId ? String(raw.razorpayOrderId) : undefined,
            paymentMode:
              raw.paymentMode === 'test' ||
              raw.paymentMode === 'live' ||
              raw.paymentMode === 'unconfigured'
                ? raw.paymentMode
                : undefined,
            documentSettingsSnapshot: isPlainObject(raw.documentSettingsSnapshot)
              ? (raw.documentSettingsSnapshot as unknown as Order['documentSettingsSnapshot'])
              : undefined,
            invoiceThemeId: raw.invoiceThemeId ? String(raw.invoiceThemeId) : undefined,
            invoiceThemeSnapshot: isPlainObject(raw.invoiceThemeSnapshot)
              ? sanitizeInvoiceThemeConfig(
                  raw.invoiceThemeSnapshot as unknown as InvoiceThemeConfig
                )
              : undefined,
            dueDate: raw.dueDate ? String(raw.dueDate) : undefined,
            gstRate: typeof raw.gstRate === 'number' ? raw.gstRate : undefined,
            documentNotes: raw.documentNotes ? String(raw.documentNotes) : undefined,
            createdAtMs: createdMs
          };
        });
        loaded.sort((a, b) => (timestamps.get(b.id) || 0) - (timestamps.get(a.id) || 0));
        setOrders(loaded);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );

    return () => unsubscribe();
  }, [isCloudAdminReady, myLocalOrders, user]);

  // Real-time Firestore listener: Customers Directory (Admin-only)
  useEffect(() => {
    if (!isCloudAdminReady) {
      setCloudCustomers([]);
      return;
    }
    const q = query(collection(db, 'customers'), limit(200));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const loaded: CustomerRecord[] = snapshot.docs.map((docSnap) => {
          const raw = docSnap.data();
          return {
            id: docSnap.id,
            name: String(raw.name || ''),
            mobile: String(raw.mobile || ''),
            email: raw.email ? String(raw.email) : undefined,
            city: raw.city ? String(raw.city) : undefined,
            createdAtMs: getTimeMillis(raw.createdAt)
          };
        });
        loaded.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setCloudCustomers(loaded);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'customers');
      }
    );
    return () => unsubscribe();
  }, [isCloudAdminReady]);

  // Real-time Firestore listener: Reviews (Admin sees all; public sees Approved only)
  useEffect(() => {
    if (!isAuthReady) return;
    const q = isCloudAdminReady
      ? query(collection(db, 'reviews'), limit(150))
      : query(collection(db, 'reviews'), where('status', '==', 'Approved'), limit(100));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const loaded: ProductReview[] = snapshot.docs.map((docSnap) => {
          const raw = docSnap.data();
          return {
            id: docSnap.id,
            productId: String(raw.productId || ''),
            productName: String(raw.productName || ''),
            customerName: String(raw.customerName || ''),
            rating: Number(raw.rating ?? 5),
            comment: String(raw.comment || ''),
            status: (raw.status as ProductReview['status']) || 'Pending',
            adminReply: raw.adminReply ? String(raw.adminReply) : undefined,
            createdAtMs: getTimeMillis(raw.createdAt)
          };
        });
        loaded.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setReviews(loaded);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'reviews');
      }
    );
    return () => unsubscribe();
  }, [isAuthReady, isCloudAdminReady]);

  // Real-time Firestore listener: Admin Activity Feed (Admin-only)
  useEffect(() => {
    if (!isCloudAdminReady) {
      setAdminActivities([]);
      return;
    }
    const q = query(collection(db, 'adminActivity'), limit(100));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const loaded: AdminActivity[] = snapshot.docs.map((docSnap) => {
          const raw = docSnap.data();
          return {
            id: docSnap.id,
            type: raw.type as AdminActivityType,
            title: String(raw.title || ''),
            detail: String(raw.detail || ''),
            amount: typeof raw.amount === 'number' ? raw.amount : undefined,
            refId: raw.refId ? String(raw.refId) : undefined,
            createdAtMs: getTimeMillis(raw.createdAt)
          };
        });
        loaded.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setAdminActivities(loaded);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'adminActivity');
      }
    );
    return () => unsubscribe();
  }, [isCloudAdminReady]);

  // Persist Wishlist & Local Customer Orders & User Auth
  useEffect(() => {
    localStorage.setItem('klassy_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('klassy_my_orders', JSON.stringify(myLocalOrders));
  }, [myLocalOrders]);

  useEffect(() => {
    try {
      localStorage.setItem('klassy_cart_v2', JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  const setActiveTab = (tab: ActiveTab) => {
    if (tab === 'checkout' && !isCustomerAuthenticated) {
      setPostLoginRedirect((prev) =>
        prev || {
          tab: 'checkout',
          mode: directCheckoutItem ? 'buy-now' : 'cart',
          productId: directCheckoutItem?.productId,
          productName: directCheckoutItem?.name || 'Cart Checkout'
        }
      );
      setAccountSubTab('orders');
      setActiveTabState('account');
      addToast('Checkout करने के लिए कृपया WhatsApp OTP से लॉगिन करें।', 'info');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setActiveTabState(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openWishlist = () => {
    setAccountSubTab('wishlist');
    setActiveTab('account');
  };

  // Admin Google Cloud Sync Auth Actions
  const connectAdminCloudSync = async (): Promise<boolean> => {
    try {
      const signedIn = await signInAdminWithGoogle();
      if (!isAuthorizedAdminUser(signedIn)) {
        addToast(
          `Signed in as ${signedIn.email || 'unknown'}. Please use authorized Admin Google email (khushbooyugesh0006@gmail.com) to save products.`,
          'error'
        );
        await signOutFirebase();
        return false;
      }
      addToast('Admin Cloud Sync connected! All product changes now save permanently.', 'success');
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Google sign-in cancelled or failed.';
      addToast(message, 'error');
      return false;
    }
  };

  const disconnectAdminCloudSync = async (): Promise<void> => {
    setIsCompletingAdminRecovery(false);
    await signOutFirebase();
    addToast('Admin session logged out safely.', 'info');
  };

  const logActivity = useCallback(
    async (
      type: AdminActivityType,
      title: string,
      detail: string,
      extra?: { amount?: number; refId?: string; customerSessionId?: string }
    ) => {
      const actId = `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      try {
        await setDoc(
          doc(db, 'adminActivity', actId),
          stripUndefined({
            id: actId,
            type,
            title: title.slice(0, 160),
            detail: detail.slice(0, 300),
            amount:
              typeof extra?.amount === 'number' && extra.amount >= 0
                ? extra.amount
                : undefined,
            refId: extra?.refId ? extra.refId.slice(0, 128) : undefined,
            customerSessionId: extra?.customerSessionId
              ? extra.customerSessionId.slice(0, 128)
              : undefined,
            createdAt: serverTimestamp()
          })
        );
      } catch {
        // Non-blocking audit feed write
      }
    },
    []
  );

  // Store Timings & Settings
  const updateStoreTimings = async (newTimings: string): Promise<void> => {
    setStoreTimings(newTimings);
    setStoreSettings((prev) => ({ ...prev, timings: newTimings }));
    if (!isCloudAdminReady) return;
    try {
      await setDoc(
        doc(db, 'storeSettings', 'general'),
        { timings: newTimings.slice(0, 200), updatedAt: serverTimestamp() },
        { merge: true }
      );
      addToast('Store timings saved to database.', 'success');
    } catch (error) {
      addToast('Failed to save store timings.', 'error');
      handleFirestoreError(error, OperationType.WRITE, 'storeSettings/general');
    }
  };

  const updateStoreSettings = async (updates: Partial<StoreSettingsData>): Promise<boolean> => {
    const next: StoreSettingsData = {
      ...storeSettings,
      ...updates
    };
    setStoreSettings(next);
    setStoreTimings(next.timings);
    if (!isCloudAdminReady) {
      addToast('Please sign in as Admin to save store settings.', 'error');
      return false;
    }
    try {
      const capMedia = (val?: string) =>
        val && val.trim().length > 0 && val.trim().length <= 120000 ? val.trim() : undefined;

      await setDoc(
        doc(db, 'storeSettings', 'general'),
        stripUndefined({
          timings: next.timings.slice(0, 200),
          announcementText: next.announcementText?.slice(0, 240),
          freeShippingThreshold: Math.max(0, Number(next.freeShippingThreshold) || 0),
          defaultShippingFee: Math.max(0, Number(next.defaultShippingFee) || 0),
          lowStockThreshold: Math.max(1, Math.min(500, Math.round(Number(next.lowStockThreshold) || 10))),
          whatsappNumber: next.whatsappNumber.slice(0, 20),
          storePhone: next.storePhone.slice(0, 20),
          storeAddress: next.storeAddress.slice(0, 300),
          ownerName: next.ownerName?.trim().slice(0, 120) || STORE_INFO.owner,
          businessName: next.businessName?.trim().slice(0, 120) || STORE_INFO.name,
          businessLogo: capMedia(next.businessLogo),
          warehouseAddress:
            next.warehouseAddress?.trim().slice(0, 400) ||
            next.storeAddress.slice(0, 400) ||
            STORE_INFO.address,
          invoiceDesign: next.invoiceDesign || 'classic',
          shippingLabelDesign: next.shippingLabelDesign || 'standard',
          shippingLabelFormat: next.shippingLabelFormat || '4x6',
          signatureImage: capMedia(next.signatureImage),
          stampImage: capMedia(next.stampImage),
          invoiceFooter: next.invoiceFooter?.trim().slice(0, 400) || DEFAULT_INVOICE_FOOTER,
          businessEmail: next.businessEmail?.trim().slice(0, 160) || undefined,
          businessWebsite: next.businessWebsite?.trim().slice(0, 200) || undefined,
          gstNumber: next.gstNumber?.trim().slice(0, 40) || undefined,
          bankName: next.bankName?.trim().slice(0, 120) || undefined,
          bankAccountNumber: next.bankAccountNumber?.trim().slice(0, 60) || undefined,
          bankIfsc: next.bankIfsc?.trim().slice(0, 30) || undefined,
          upiId: next.upiId?.trim().slice(0, 100) || undefined,
          defaultGstRate:
            typeof next.defaultGstRate === 'number'
              ? Math.max(0, Math.min(50, next.defaultGstRate))
              : undefined,
          invoiceTerms: next.invoiceTerms?.trim().slice(0, 800) || undefined,
          socialInstagram: next.socialInstagram?.trim().slice(0, 160) || undefined,
          socialFacebook: next.socialFacebook?.trim().slice(0, 160) || undefined,
          socialYoutube: next.socialYoutube?.trim().slice(0, 160) || undefined,
          defaultInvoiceThemeId: next.defaultInvoiceThemeId
            ? next.defaultInvoiceThemeId.slice(0, 80)
            : undefined,
          defaultInvoiceTheme: next.defaultInvoiceTheme
            ? sanitizeInvoiceThemeConfig(next.defaultInvoiceTheme)
            : undefined,
          favoriteThemeIds: Array.isArray(next.favoriteThemeIds)
            ? next.favoriteThemeIds.map((s) => String(s).slice(0, 80)).slice(0, 150)
            : undefined,
          recentThemeIds: Array.isArray(next.recentThemeIds)
            ? next.recentThemeIds.map((s) => String(s).slice(0, 80)).slice(0, 30)
            : undefined,
          updatedAt: serverTimestamp()
        }),
        { merge: true }
      );
      addToast('Store, shipping & invoice settings saved permanently!', 'success');
      return true;
    } catch (error) {
      addToast('Failed to save store settings.', 'error');
      handleFirestoreError(error, OperationType.WRITE, 'storeSettings/general');
      return false;
    }
  };

  // Computed Active Festival Theme & Shopper Controls
  const activeFestivalPreset = React.useMemo(
    () => getFestivalPreset(festivalSettings.activeFestivalId),
    [festivalSettings.activeFestivalId]
  );

  const isFestivalThemeActive = React.useMemo(
    () => isFestivalActiveNow(festivalSettings, new Date(festivalClockTick)),
    [festivalSettings, festivalClockTick]
  );

  const effectiveFestivalAnimationsEnabled =
    isFestivalThemeActive && festivalSettings.animationsEnabled && userFestivalAnimationEnabled;

  const toggleUserFestivalAnimation = useCallback(() => {
    setUserFestivalAnimationEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('klassy_festival_animations_pref', String(next));
      } catch {
        // ignore storage errors
      }
      addToast(
        next ? 'Festival animations turned ON ✨' : 'Festival animations paused cleanly.',
        'info'
      );
      return next;
    });
  }, [addToast]);

  const updateFestivalSettings = async (nextSettings: FestivalSettingsData): Promise<boolean> => {
    if (!isCloudAdminReady) {
      addToast('Please sign in as Admin to publish Festival Theme settings.', 'error');
      return false;
    }
    const safeId: FestivalId = FESTIVAL_IDS.includes(nextSettings.activeFestivalId)
      ? nextSettings.activeFestivalId
      : 'diwali';
    const cleanBannerImg =
      nextSettings.bannerImage && nextSettings.bannerImage.trim().length > 0
        ? nextSettings.bannerImage.trim()
        : undefined;

    if (cleanBannerImg && cleanBannerImg.length > 450000) {
      addToast(
        'Festival banner image is too large (>439 KB). Please compress or use a smaller image.',
        'error'
      );
      return false;
    }

    const payload = stripUndefined({
      enabled: Boolean(nextSettings.enabled),
      mode: nextSettings.mode === 'auto' ? 'auto' : 'manual',
      activeFestivalId: safeId,
      startDate: String(nextSettings.startDate || '').trim().slice(0, 20),
      endDate: String(nextSettings.endDate || '').trim().slice(0, 20),
      animationsEnabled: Boolean(nextSettings.animationsEnabled),
      bannerEnabled: Boolean(nextSettings.bannerEnabled),
      bannerImage: cleanBannerImg,
      offerTitle: String(nextSettings.offerTitle || '').trim().slice(0, 160),
      offerDescription: String(nextSettings.offerDescription || '').trim().slice(0, 400),
      discountPercentage: Math.max(
        0,
        Math.min(95, Math.round(Number(nextSettings.discountPercentage || 0)))
      ),
      couponCode: String(nextSettings.couponCode || '')
        .trim()
        .toUpperCase()
        .slice(0, 40),
      ctaLabel: String(nextSettings.ctaLabel || 'Shop Festival Deals')
        .trim()
        .slice(0, 60),
      featuredProductIds: Array.isArray(nextSettings.featuredProductIds)
        ? Array.from(
            new Set(
              nextSettings.featuredProductIds
                .map((id) => String(id).trim().slice(0, 128))
                .filter(Boolean)
            )
          ).slice(0, 24)
        : [],
      updatedAt: serverTimestamp()
    });

    try {
      await setDoc(doc(db, 'festivalSettings', 'current'), payload);
      setFestivalSettings({
        enabled: payload.enabled,
        mode: payload.mode as 'auto' | 'manual',
        activeFestivalId: payload.activeFestivalId,
        startDate: payload.startDate,
        endDate: payload.endDate,
        animationsEnabled: payload.animationsEnabled,
        bannerEnabled: payload.bannerEnabled,
        bannerImage: cleanBannerImg || '',
        offerTitle: payload.offerTitle,
        offerDescription: payload.offerDescription,
        discountPercentage: payload.discountPercentage,
        couponCode: payload.couponCode,
        ctaLabel: payload.ctaLabel,
        featuredProductIds: payload.featuredProductIds
      });
      setFestivalClockTick(Date.now());
      addToast('Festival Theme & Offer settings saved live to Firebase! 🎉', 'success');
      return true;
    } catch (error) {
      addToast('Failed to save festival settings.', 'error');
      handleFirestoreError(error, OperationType.WRITE, 'festivalSettings/current');
      return false;
    }
  };

  // Invoice Theme Studio Actions
  const allInvoiceThemes = React.useMemo(
    () => [...customInvoiceThemes, ...BUILT_IN_INVOICE_THEMES],
    [customInvoiceThemes]
  );

  const activeDefaultTheme = React.useMemo(() => {
    if (storeSettings.defaultInvoiceTheme) {
      return storeSettings.defaultInvoiceTheme;
    }
    if (storeSettings.defaultInvoiceThemeId) {
      return (
        allInvoiceThemes.find((t) => t.id === storeSettings.defaultInvoiceThemeId) ||
        getBuiltInThemeById(storeSettings.defaultInvoiceThemeId) ||
        DEFAULT_INVOICE_THEME
      );
    }
    return DEFAULT_INVOICE_THEME;
  }, [storeSettings.defaultInvoiceTheme, storeSettings.defaultInvoiceThemeId, allInvoiceThemes]);

  const setDefaultInvoiceTheme = async (theme: InvoiceThemeConfig): Promise<boolean> => {
    const clean = sanitizeInvoiceThemeConfig(theme);
    const recentPrev = storeSettings.recentThemeIds || [];
    const nextRecent = [clean.id, ...recentPrev.filter((id) => id !== clean.id)].slice(0, 20);
    const ok = await updateStoreSettings({
      defaultInvoiceThemeId: clean.id,
      defaultInvoiceTheme: clean,
      recentThemeIds: nextRecent
    });
    if (ok) {
      addToast(`Default invoice theme set to "${clean.name}"`, 'success');
    }
    return ok;
  };

  const saveCustomInvoiceTheme = async (theme: InvoiceThemeConfig): Promise<boolean> => {
    if (!isCloudAdminReady) {
      addToast('Please sign in as Admin to save custom invoice themes.', 'error');
      return false;
    }
    const clean = sanitizeInvoiceThemeConfig({
      ...theme,
      isCustom: true
    });
    try {
      const existingCustom = customInvoiceThemes.find((t) => t.id === clean.id);
      if (existingCustom) {
        await updateDoc(
          doc(db, 'invoiceThemes', clean.id),
          stripUndefined({
            ...clean,
            updatedAt: serverTimestamp()
          })
        );
      } else {
        await setDoc(
          doc(db, 'invoiceThemes', clean.id),
          stripUndefined({
            ...clean,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          })
        );
      }
      addToast(`Saved custom invoice theme "${clean.name}"`, 'success');
      return true;
    } catch (error) {
      addToast('Failed to save custom invoice theme.', 'error');
      handleFirestoreError(error, OperationType.WRITE, `invoiceThemes/${clean.id}`);
      return false;
    }
  };

  const deleteCustomInvoiceTheme = async (themeId: string): Promise<boolean> => {
    if (!isCloudAdminReady) {
      addToast('Please sign in as Admin to delete custom invoice themes.', 'error');
      return false;
    }
    try {
      await deleteDoc(doc(db, 'invoiceThemes', themeId));
      if (storeSettings.defaultInvoiceThemeId === themeId) {
        await updateStoreSettings({
          defaultInvoiceThemeId: DEFAULT_INVOICE_THEME.id,
          defaultInvoiceTheme: DEFAULT_INVOICE_THEME
        });
      }
      addToast('Custom theme deleted.', 'info');
      return true;
    } catch (error) {
      addToast('Failed to delete custom theme.', 'error');
      handleFirestoreError(error, OperationType.DELETE, `invoiceThemes/${themeId}`);
      return false;
    }
  };

  const toggleFavoriteTheme = async (themeId: string): Promise<void> => {
    const current = storeSettings.favoriteThemeIds || [];
    const exists = current.includes(themeId);
    const next = exists ? current.filter((id) => id !== themeId) : [themeId, ...current].slice(0, 150);
    setStoreSettings((prev) => ({ ...prev, favoriteThemeIds: next }));
    if (!isCloudAdminReady) return;
    try {
      await setDoc(
        doc(db, 'storeSettings', 'general'),
        { favoriteThemeIds: next, updatedAt: serverTimestamp() },
        { merge: true }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'storeSettings/general');
    }
  };

  const recordRecentTheme = async (themeId: string): Promise<void> => {
    const current = storeSettings.recentThemeIds || [];
    const next = [themeId, ...current.filter((id) => id !== themeId)].slice(0, 20);
    setStoreSettings((prev) => ({ ...prev, recentThemeIds: next }));
    if (!isCloudAdminReady) return;
    try {
      await setDoc(
        doc(db, 'storeSettings', 'general'),
        { recentThemeIds: next, updatedAt: serverTimestamp() },
        { merge: true }
      );
    } catch {
      // Non-blocking recent tracker
    }
  };

  const updateOrderInvoiceDetails = async (
    orderId: string,
    payload: {
      theme?: InvoiceThemeConfig;
      invoiceNumber?: string;
      invoiceDate?: string;
      dueDate?: string;
      gstRate?: number;
      documentNotes?: string;
    }
  ): Promise<boolean> => {
    if (!isCloudAdminReady) {
      addToast('Please sign in as Admin to save changes to this order invoice.', 'error');
      return false;
    }
    try {
      const updates: Record<string, unknown> = {
        updatedAt: serverTimestamp()
      };
      if (payload.theme) {
        const cleanTheme = sanitizeInvoiceThemeConfig(payload.theme);
        updates.invoiceThemeId = cleanTheme.id;
        updates.invoiceThemeSnapshot = cleanTheme;
      }
      if (payload.invoiceNumber !== undefined && payload.invoiceNumber.trim()) {
        updates.invoiceNumber = payload.invoiceNumber.trim().slice(0, 80);
      }
      if (payload.invoiceDate !== undefined && payload.invoiceDate.trim()) {
        updates.invoiceDate = payload.invoiceDate.trim().slice(0, 40);
      }
      if (payload.dueDate !== undefined && payload.dueDate.trim()) {
        updates.dueDate = payload.dueDate.trim().slice(0, 40);
      }
      if (payload.gstRate !== undefined) {
        updates.gstRate = Math.max(0, Math.min(50, Number(payload.gstRate) || 0));
      }
      if (payload.documentNotes !== undefined) {
        updates.documentNotes = payload.documentNotes.trim().slice(0, 600);
      }

      await updateDoc(doc(db, 'orders', orderId), stripUndefined(updates));
      addToast(`Updated invoice design & metadata for Order #${orderId}`, 'success');
      return true;
    } catch (error) {
      addToast('Failed to update order invoice.', 'error');
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
      return false;
    }
  };

  // Track Product Views cleanly once per product per session
  const trackProductView = useCallback((id: string) => {
    if (!id || LEGACY_DEMO_PRODUCT_IDS.has(id)) return;
    try {
      const seenKey = `kyg_viewed_${id}`;
      if (sessionStorage.getItem(seenKey)) return;
      sessionStorage.setItem(seenKey, '1');
      void updateDoc(doc(db, 'products', id), {
        viewCount: increment(1)
      }).catch(() => {});
    } catch {
      // ignore session storage / view count errors
    }
  }, []);

  const setSelectedProductId = useCallback(
    (id: string | null) => {
      setSelectedProductIdState(id);
      if (id) trackProductView(id);
    },
    [trackProductView]
  );

  const setQuickViewProduct = useCallback(
    (p: Product | null) => {
      setQuickViewProductState(p);
      if (p?.id) trackProductView(p.id);
    },
    [trackProductView]
  );

  // Product Actions (Firestore Permanent Persistence)
  const addProduct = async (product: Omit<Product, 'id'>): Promise<boolean> => {
    setLastProductError(null);
    if (!isCloudAdminReady) {
      const msg =
        'Admin authentication required: sign in with verified Admin email (khushbooyugesh0006@gmail.com) or Admin phone (+91 9905542661).';
      setLastProductError(msg);
      addToast(msg, 'error');
      return false;
    }

    const trimmedName = String(product.name || '').trim().slice(0, 160);
    if (!trimmedName) {
      const msg = 'Product name is required.';
      setLastProductError(msg);
      addToast(msg, 'error');
      return false;
    }

    const productId = `prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const desc = (product.description || '').slice(0, 4000);
    const shortDesc = (product.shortDescription || desc || trimmedName).slice(0, 300);
    const rawStock = Number(product.stock ?? 50);
    const stockNum = Number.isFinite(rawStock) ? Math.max(0, Math.round(rawStock)) : 0;
    const rawPrice = Number(product.price ?? 0);
    const priceNum = Number.isFinite(rawPrice) ? Math.max(0, rawPrice) : 0;
    const rawOriginal = Number(product.originalPrice ?? 0);
    const rawCost = product.costPrice !== undefined ? Number(product.costPrice) : NaN;
    const rawRating = Number(product.rating ?? 4.9);
    const rawReviewCount = Number(product.reviewCount ?? 0);
    const rawLowThreshold = Number(product.lowStockThreshold ?? 10);
    const rawViewCount = Number(product.viewCount ?? 0);

    const generatedSku =
      product.sku?.trim() ||
      `KYG-${(product.category || 'GIFT').slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const trimmedMainImage = String(product.image || '').trim();
    if (!trimmedMainImage) {
      const msg = 'Main product image is missing.';
      setLastProductError(msg);
      addToast(msg, 'error');
      return false;
    }
    if (trimmedMainImage.length > 450000) {
      const msg = `Main image is too large (${Math.round(trimmedMainImage.length / 1024)} KB). Maximum allowed is 439 KB.`;
      setLastProductError(msg);
      addToast(msg, 'error');
      return false;
    }

    const extraImgs =
      Array.isArray(product.additionalImages) && product.additionalImages.length > 0
        ? product.additionalImages.filter((u) => typeof u === 'string' && u.length > 0 && u.length <= 450000).slice(0, 6)
        : undefined;

    const payload = stripUndefined({
      id: productId,
      sku: generatedSku.slice(0, 80),
      name: trimmedName,
      category: (product.category || 'personalized-gifts').slice(0, 80),
      categoryName: (product.categoryName || 'Gifts').slice(0, 100),
      price: priceNum,
      originalPrice: Number.isFinite(rawOriginal) && rawOriginal > 0 ? rawOriginal : undefined,
      costPrice: Number.isFinite(rawCost) && rawCost >= 0 ? rawCost : undefined,
      rating: Number.isFinite(rawRating) ? Math.min(5, Math.max(0, rawRating)) : 4.9,
      reviewCount: Number.isFinite(rawReviewCount) ? Math.max(0, Math.round(rawReviewCount)) : 0,
      description: desc,
      shortDescription: shortDesc,
      seoTitle: product.seoTitle?.trim() ? product.seoTitle.trim().slice(0, 200) : undefined,
      image: trimmedMainImage,
      additionalImages: extraImgs && extraImgs.length > 0 ? extraImgs : undefined,
      isCustomizable: Boolean(product.isCustomizable),
      isFeatured: Boolean(product.isFeatured),
      isTrending: Boolean(product.isTrending),
      isBestSeller: Boolean(product.isBestSeller),
      isNew: Boolean(product.isNew),
      status: product.status || (stockNum === 0 ? 'Out of Stock' : 'Active'),
      stock: stockNum,
      lowStockThreshold: Number.isFinite(rawLowThreshold)
        ? Math.max(0, Math.min(1000, Math.round(rawLowThreshold)))
        : 10,
      viewCount: Number.isFinite(rawViewCount) ? Math.max(0, Math.round(rawViewCount)) : 0,
      customizationOptions: product.customizationOptions,
      tags: (Array.isArray(product.tags) && product.tags.length > 0 ? product.tags : ['custom'])
        .map((t) => String(t).slice(0, 60))
        .slice(0, 20),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    const approxBytes = new Blob([JSON.stringify(payload)]).size;
    console.info('[Klassy Print AddProduct] Saving to Firestore', {
      productId,
      name: payload.name,
      category: payload.category,
      imageChars: trimmedMainImage.length,
      extraImagesCount: extraImgs?.length || 0,
      approxBytes,
      authEmail: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      phoneNumber: auth.currentUser?.phoneNumber || null
    });

    if (approxBytes > 980000) {
      const msg = `Total product payload (${Math.round(approxBytes / 1024)} KB) exceeds Firestore 1 MB document limit. Please reduce gallery images.`;
      setLastProductError(msg);
      addToast(msg, 'error');
      return false;
    }

    try {
      await setDoc(doc(db, 'products', productId), payload);
      console.info('[Klassy Print AddProduct] Saved successfully:', productId);
      void logActivity('Product Added', `Added ${trimmedName}`, `SKU ${generatedSku} • Stock ${stockNum}`, {
        amount: priceNum,
        refId: productId
      });
      addToast(`Product "${trimmedName}" saved permanently to database!`, 'success');
      return true;
    } catch (error) {
      const details = logFirestoreError(error, OperationType.CREATE, `products/${productId}`, {
        approxBytes,
        imageChars: trimmedMainImage.length,
        extraImagesCount: extraImgs?.length || 0
      });
      setLastProductError(details.userMessage);
      addToast(`Save failed: ${details.userMessage}`, 'error');
      return false;
    }
  };

  const duplicateProduct = async (product: Product): Promise<boolean> => {
    const { id: _ignoreId, ...rest } = product;
    return addProduct({
      ...rest,
      name: `${product.name} (Copy)`,
      sku: product.sku ? `${product.sku}-COPY` : undefined,
      viewCount: 0
    });
  };

  const bulkAddProducts = async (items: Omit<Product, 'id'>[]): Promise<number> => {
    if (!isCloudAdminReady) {
      addToast('Please sign in as Admin to import products.', 'error');
      return 0;
    }
    let added = 0;
    for (const item of items.slice(0, 50)) {
      const ok = await addProduct(item);
      if (ok) added += 1;
    }
    return added;
  };

  const updateProduct = async (id: string, updates: Partial<Product>): Promise<boolean> => {
    setLastProductError(null);
    if (!isCloudAdminReady) {
      const msg = 'Admin authentication required: sign in as Admin to update products permanently.';
      setLastProductError(msg);
      addToast(msg, 'error');
      return false;
    }

    const sanitized: Record<string, unknown> = {};
    if (updates.sku !== undefined) sanitized.sku = updates.sku.trim().slice(0, 80);
    if (updates.name !== undefined) {
      const trimmed = updates.name.trim().slice(0, 160);
      if (!trimmed) {
        const msg = 'Product name cannot be empty.';
        setLastProductError(msg);
        addToast(msg, 'error');
        return false;
      }
      sanitized.name = trimmed;
    }
    if (updates.category !== undefined) sanitized.category = updates.category.slice(0, 80);
    if (updates.categoryName !== undefined) sanitized.categoryName = updates.categoryName.slice(0, 100);
    if (updates.price !== undefined) {
      const n = Number(updates.price);
      sanitized.price = Number.isFinite(n) ? Math.max(0, n) : 0;
    }
    if (updates.originalPrice !== undefined && Number.isFinite(Number(updates.originalPrice)) && Number(updates.originalPrice) > 0) {
      sanitized.originalPrice = Number(updates.originalPrice);
    }
    if (updates.costPrice !== undefined && Number.isFinite(Number(updates.costPrice)) && Number(updates.costPrice) >= 0) {
      sanitized.costPrice = Number(updates.costPrice);
    }
    if (updates.rating !== undefined && Number.isFinite(Number(updates.rating))) {
      sanitized.rating = Math.min(5, Math.max(0, Number(updates.rating)));
    }
    if (updates.reviewCount !== undefined && Number.isFinite(Number(updates.reviewCount))) {
      sanitized.reviewCount = Math.max(0, Math.round(Number(updates.reviewCount)));
    }
    if (updates.description !== undefined) sanitized.description = updates.description.slice(0, 4000);
    if (updates.shortDescription !== undefined) sanitized.shortDescription = updates.shortDescription.slice(0, 300);
    if (updates.seoTitle !== undefined) sanitized.seoTitle = updates.seoTitle.slice(0, 200);
    if (updates.image !== undefined) {
      const img = String(updates.image).trim();
      if (!img) {
        const msg = 'Main product image is missing.';
        setLastProductError(msg);
        addToast(msg, 'error');
        return false;
      }
      if (img.length > 450000) {
        const msg = `Main image is too large (${Math.round(img.length / 1024)} KB). Maximum allowed is 439 KB.`;
        setLastProductError(msg);
        addToast(msg, 'error');
        return false;
      }
      sanitized.image = img;
    }
    if (updates.additionalImages !== undefined) {
      sanitized.additionalImages = updates.additionalImages
        .filter((u) => typeof u === 'string' && u.length > 0 && u.length <= 450000)
        .slice(0, 6);
    }
    if (updates.isCustomizable !== undefined) sanitized.isCustomizable = Boolean(updates.isCustomizable);
    if (updates.isFeatured !== undefined) sanitized.isFeatured = Boolean(updates.isFeatured);
    if (updates.isTrending !== undefined) sanitized.isTrending = Boolean(updates.isTrending);
    if (updates.isBestSeller !== undefined) sanitized.isBestSeller = Boolean(updates.isBestSeller);
    if (updates.isNew !== undefined) sanitized.isNew = Boolean(updates.isNew);
    if (updates.status !== undefined) sanitized.status = updates.status;
    if (updates.stock !== undefined && Number.isFinite(Number(updates.stock))) {
      sanitized.stock = Math.max(0, Math.round(Number(updates.stock)));
    }
    if (updates.lowStockThreshold !== undefined && Number.isFinite(Number(updates.lowStockThreshold))) {
      sanitized.lowStockThreshold = Math.max(0, Math.min(1000, Math.round(Number(updates.lowStockThreshold))));
    }
    if (updates.customizationOptions !== undefined) {
      sanitized.customizationOptions = stripUndefined(updates.customizationOptions);
    }
    if (updates.tags !== undefined) {
      sanitized.tags = updates.tags.map((t) => String(t).slice(0, 60)).slice(0, 20);
    }
    sanitized.updatedAt = serverTimestamp();

    const approxBytes = new Blob([JSON.stringify(sanitized)]).size;
    if (approxBytes > 980000) {
      const msg = `Total product payload (${Math.round(approxBytes / 1024)} KB) exceeds Firestore 1 MB document limit. Please reduce gallery images.`;
      setLastProductError(msg);
      addToast(msg, 'error');
      return false;
    }

    try {
      await updateDoc(doc(db, 'products', id), sanitized);
      const existingProd = products.find((p) => p.id === id);
      const isStockOnly =
        updates.stock !== undefined && Object.keys(updates).filter((k) => k !== 'status').length === 1;
      void logActivity(
        isStockOnly ? 'Stock Updated' : 'Product Updated',
        `${isStockOnly ? 'Stock adjusted' : 'Updated'} ${updates.name || existingProd?.name || id}`,
        updates.stock !== undefined ? `New stock: ${updates.stock} pcs` : 'Catalog details saved',
        { refId: id }
      );
      addToast('Product updated across all devices!', 'success');
      return true;
    } catch (error) {
      const details = logFirestoreError(error, OperationType.UPDATE, `products/${id}`, {
        approxBytes
      });
      setLastProductError(details.userMessage);
      addToast(`Update failed: ${details.userMessage}`, 'error');
      return false;
    }
  };

  const deleteProduct = async (id: string): Promise<boolean> => {
    if (!isCloudAdminReady) {
      addToast('Please connect Admin Cloud Save first to delete products.', 'error');
      return false;
    }

    const target = products.find((p) => p.id === id);
    try {
      await deleteDoc(doc(db, 'products', id));
      addToast(`Product "${target?.name || id}" permanently deleted.`, 'info');
      return true;
    } catch (error) {
      addToast('Failed to delete product from database.', 'error');
      handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
      return false;
    }
  };

  // Seed default categories/banners/coupons into Firestore only if empty when admin edits/creates
  const ensureCategoriesMaterialized = async (excludeId?: string) => {
    const snap = await getDocs(query(collection(db, 'categories'), limit(5)));
    if (snap.empty) {
      const batch = writeBatch(db);
      for (const cat of CATEGORIES_DATA) {
        if (cat.id === excludeId) continue;
        batch.set(doc(db, 'categories', cat.id), {
          id: cat.id,
          name: cat.name,
          hindiName: cat.hindiName,
          slug: cat.slug,
          icon: cat.icon,
          description: cat.description,
          image: cat.image,
          itemCount: Math.round(Number(cat.itemCount || 0)),
          updatedAt: serverTimestamp()
        });
      }
      await batch.commit();
    }
  };

  const ensureBannersMaterialized = async (excludeId?: string) => {
    const snap = await getDocs(query(collection(db, 'banners'), limit(5)));
    if (snap.empty) {
      const batch = writeBatch(db);
      for (const b of INITIAL_BANNERS) {
        if (b.id === excludeId) continue;
        batch.set(doc(db, 'banners', b.id), {
          id: b.id,
          kicker: b.kicker,
          title: b.title,
          highlight: b.highlight,
          subtitle: b.subtitle,
          priceTag: b.priceTag,
          image: b.image,
          imageAlt: b.imageAlt,
          categoryId: b.categoryId,
          ctaLabel: b.ctaLabel,
          isActive: Boolean(b.isActive),
          updatedAt: serverTimestamp()
        });
      }
      await batch.commit();
    }
  };

  const ensureCouponsMaterialized = async (excludeIdOrCode?: string) => {
    const snap = await getDocs(query(collection(db, 'coupons'), limit(5)));
    if (snap.empty) {
      const batch = writeBatch(db);
      for (const cp of INITIAL_COUPONS) {
        const cpId = cp.id || `cp-${cp.code.toLowerCase()}`;
        if (cpId === excludeIdOrCode || cp.code === excludeIdOrCode) continue;
        batch.set(doc(db, 'coupons', cpId), stripUndefined({
          id: cpId,
          code: cp.code,
          discountPercentage: cp.discountPercentage,
          minOrderValue: cp.minOrderValue,
          minOrderAmount: cp.minOrderAmount ?? cp.minOrderValue,
          description: cp.description,
          isActive: cp.isActive ?? true,
          expiresAt: cp.expiresAt,
          createdAt: serverTimestamp()
        }));
      }
      await batch.commit();
    }
  };

  // Category Actions
  const addCategory = async (category: Omit<CategoryInfo, 'id' | 'slug'>): Promise<boolean> => {
    if (!isCloudAdminReady) {
      addToast('Please connect Admin Cloud Save first.', 'error');
      return false;
    }

    const slug =
      category.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || `cat-${Date.now()}`;

    try {
      await ensureCategoriesMaterialized();
      await setDoc(doc(db, 'categories', slug), {
        id: slug,
        name: category.name.trim().slice(0, 100),
        hindiName: (category.hindiName || '').slice(0, 120),
        slug: slug.slice(0, 100),
        icon: (category.icon || '🎁').slice(0, 20),
        description: (category.description || '').slice(0, 500),
        image: category.image || '',
        itemCount: Math.max(0, Math.round(Number(category.itemCount ?? 0))),
        updatedAt: serverTimestamp()
      });
      addToast(`Category "${category.name}" saved!`, 'success');
      return true;
    } catch (error) {
      addToast('Failed to save category.', 'error');
      handleFirestoreError(error, OperationType.CREATE, `categories/${slug}`);
      return false;
    }
  };

  const updateCategory = async (id: string, updates: Partial<CategoryInfo>): Promise<boolean> => {
    if (!isCloudAdminReady) {
      addToast('Please connect Admin Cloud Save first.', 'error');
      return false;
    }

    try {
      await ensureCategoriesMaterialized();
      const sanitized: Record<string, unknown> = { updatedAt: serverTimestamp() };
      if (updates.name !== undefined) sanitized.name = updates.name.trim().slice(0, 100);
      if (updates.hindiName !== undefined) sanitized.hindiName = updates.hindiName.slice(0, 120);
      if (updates.slug !== undefined) sanitized.slug = updates.slug.slice(0, 100);
      if (updates.icon !== undefined) sanitized.icon = updates.icon.slice(0, 20);
      if (updates.description !== undefined) sanitized.description = updates.description.slice(0, 500);
      if (updates.image !== undefined) sanitized.image = updates.image;
      if (updates.itemCount !== undefined) sanitized.itemCount = Math.max(0, Math.round(Number(updates.itemCount)));

      await updateDoc(doc(db, 'categories', id), sanitized);
      addToast('Category updated!', 'success');
      return true;
    } catch (error) {
      addToast('Failed to update category.', 'error');
      handleFirestoreError(error, OperationType.UPDATE, `categories/${id}`);
      return false;
    }
  };

  const deleteCategory = async (id: string): Promise<boolean> => {
    if (!isCloudAdminReady) {
      addToast('Please connect Admin Cloud Save first.', 'error');
      return false;
    }

    try {
      await ensureCategoriesMaterialized(id);
      await deleteDoc(doc(db, 'categories', id));
      addToast('Category removed permanently.', 'info');
      return true;
    } catch (error) {
      addToast('Failed to delete category.', 'error');
      handleFirestoreError(error, OperationType.DELETE, `categories/${id}`);
      return false;
    }
  };

  // Banner Actions
  const addBanner = async (banner: Omit<HeroBanner, 'id'>): Promise<boolean> => {
    if (!isCloudAdminReady) {
      addToast('Please connect Admin Cloud Save first.', 'error');
      return false;
    }

    const bannerId = `banner-${Date.now()}`;
    try {
      await ensureBannersMaterialized();
      await setDoc(doc(db, 'banners', bannerId), {
        id: bannerId,
        kicker: (banner.kicker || '').slice(0, 120),
        title: banner.title.trim().slice(0, 160),
        highlight: (banner.highlight || '').slice(0, 160),
        subtitle: (banner.subtitle || '').slice(0, 300),
        priceTag: (banner.priceTag || '').slice(0, 80),
        image: banner.image || '',
        imageAlt: (banner.imageAlt || banner.title).slice(0, 200),
        categoryId: (banner.categoryId || 'all').slice(0, 100),
        ctaLabel: (banner.ctaLabel || 'Shop Now').slice(0, 60),
        isActive: Boolean(banner.isActive ?? true),
        updatedAt: serverTimestamp()
      });
      addToast('Hero banner saved!', 'success');
      return true;
    } catch (error) {
      addToast('Failed to save banner.', 'error');
      handleFirestoreError(error, OperationType.CREATE, `banners/${bannerId}`);
      return false;
    }
  };

  const updateBanner = async (id: string, updates: Partial<HeroBanner>): Promise<boolean> => {
    if (!isCloudAdminReady) {
      addToast('Please connect Admin Cloud Save first.', 'error');
      return false;
    }

    try {
      await ensureBannersMaterialized();
      const sanitized: Record<string, unknown> = { updatedAt: serverTimestamp() };
      if (updates.kicker !== undefined) sanitized.kicker = updates.kicker.slice(0, 120);
      if (updates.title !== undefined) sanitized.title = updates.title.trim().slice(0, 160);
      if (updates.highlight !== undefined) sanitized.highlight = updates.highlight.slice(0, 160);
      if (updates.subtitle !== undefined) sanitized.subtitle = updates.subtitle.slice(0, 300);
      if (updates.priceTag !== undefined) sanitized.priceTag = updates.priceTag.slice(0, 80);
      if (updates.image !== undefined) sanitized.image = updates.image;
      if (updates.imageAlt !== undefined) sanitized.imageAlt = updates.imageAlt.slice(0, 200);
      if (updates.categoryId !== undefined) sanitized.categoryId = updates.categoryId.slice(0, 100);
      if (updates.ctaLabel !== undefined) sanitized.ctaLabel = updates.ctaLabel.slice(0, 60);
      if (updates.isActive !== undefined) sanitized.isActive = Boolean(updates.isActive);

      await updateDoc(doc(db, 'banners', id), sanitized);
      addToast('Banner updated!', 'success');
      return true;
    } catch (error) {
      addToast('Failed to update banner.', 'error');
      handleFirestoreError(error, OperationType.UPDATE, `banners/${id}`);
      return false;
    }
  };

  const deleteBanner = async (id: string): Promise<boolean> => {
    if (!isCloudAdminReady) {
      addToast('Please connect Admin Cloud Save first.', 'error');
      return false;
    }

    try {
      await ensureBannersMaterialized(id);
      await deleteDoc(doc(db, 'banners', id));
      addToast('Banner removed permanently.', 'info');
      return true;
    } catch (error) {
      addToast('Failed to delete banner.', 'error');
      handleFirestoreError(error, OperationType.DELETE, `banners/${id}`);
      return false;
    }
  };

  // Direct Buy Now Action (Requires WhatsApp OTP Login before Checkout)
  const startBuyNow = (
    product: Product,
    options?: {
      quantity?: number;
      selectedColor?: string;
      selectedSize?: string;
      customization?: CustomizationData;
    }
  ) => {
    const qty = Math.max(1, Math.round(Number(options?.quantity ?? 1)));
    const checkoutItem: CartItem = {
      id: `buy-${product.id}-${Date.now()}`,
      productId: product.id,
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice,
      image: product.image,
      quantity: qty,
      selectedColor: options?.selectedColor,
      selectedSize: options?.selectedSize,
      customization: options?.customization
    };
    setDirectCheckoutItem(checkoutItem);

    if (!isCustomerAuthenticated) {
      setPostLoginRedirect({
        tab: 'checkout',
        productId: product.id,
        productName: product.name,
        mode: 'buy-now'
      });
      setQuickViewProductState(null);
      setCustomizerProduct(null);
      setAccountSubTab('orders');
      setActiveTabState('account');
      addToast('ऑर्डर करने के लिए कृपया WhatsApp OTP से लॉगिन करें।', 'info');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setActiveTabState('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const proceedToCheckout = (fromCart = true): boolean => {
    if (fromCart) {
      setDirectCheckoutItem(null);
    }
    if (!isCustomerAuthenticated) {
      setPostLoginRedirect({
        tab: 'checkout',
        mode: fromCart ? 'cart' : 'buy-now',
        productId: !fromCart ? directCheckoutItem?.productId : undefined,
        productName: fromCart ? 'Cart Checkout' : directCheckoutItem?.name || 'Checkout'
      });
      setAccountSubTab('orders');
      setActiveTabState('account');
      addToast('Checkout के लिए कृपया WhatsApp OTP से लॉगिन करें।', 'info');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return false;
    }
    setActiveTabState('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return true;
  };

  // Cart Actions (kept for backward structural compatibility)
  const addToCart = (item: Omit<CartItem, 'id'>) => {
    const cartItemId = `${item.productId}-${Date.now()}`;
    const newItem: CartItem = {
      ...item,
      id: cartItemId
    };
    setCart((prev) => [newItem, ...prev]);
    addToast(`"${item.name}" selected for checkout!`, 'success');
  };

  const updateCartQuantity = (id: string, delta: number) => {
    if (directCheckoutItem && directCheckoutItem.id === id) {
      const nextQty = Math.max(1, directCheckoutItem.quantity + delta);
      setDirectCheckoutItem({ ...directCheckoutItem, quantity: nextQty });
      return;
    }
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);

  // Wishlist Actions
  const toggleWishlist = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (wishlist.includes(productId)) {
      setWishlist((prev) => prev.filter((id) => id !== productId));
      addToast(`Removed "${product?.name || 'Item'}" from wishlist`, 'info');
    } else {
      setWishlist((prev) => [...prev, productId]);
      addToast(`Added "${product?.name || 'Item'}" to your wishlist ❤️`, 'success');
    }
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const ensureCustomerSessionDoc = async (
    sessionId: string,
    verifiedMobile: string,
    customerName: string
  ): Promise<void> => {
    const syncStorageKey = `kyg_csid_synced_${sessionId}`;
    if (syncedCustomerSessionsRef.current.has(sessionId)) return;
    try {
      if (localStorage.getItem(syncStorageKey) === '1') {
        syncedCustomerSessionsRef.current.add(sessionId);
        return;
      }
    } catch {
      // ignore storage availability
    }

    try {
      const existingSnap = await getDoc(doc(db, 'customerSessions', sessionId));
      if (existingSnap.exists()) {
        syncedCustomerSessionsRef.current.add(sessionId);
        try {
          localStorage.setItem(syncStorageKey, '1');
        } catch {
          // ignore
        }
        return;
      }
    } catch {
      // Proceed to create session marker doc (get is restricted to admin; create is allowed)
    }

    try {
      await setDoc(doc(db, 'customerSessions', sessionId), {
        sessionId,
        verifiedMobile: verifiedMobile.slice(0, 20),
        customerName: customerName.trim().slice(0, 120) || `Customer ${verifiedMobile.slice(-4)}`,
        otpVerified: true,
        active: true,
        createdAt: serverTimestamp(),
        expiresAt: Timestamp.fromMillis(Date.now() + 24 * 60 * 60 * 1000)
      });
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      // If document already existed (e.g. after browser refresh), Firestore evaluates update (admin-only)
      if (code !== 'permission-denied' && code !== 'already-exists') {
        throw err;
      }
    }

    syncedCustomerSessionsRef.current.add(sessionId);
    try {
      localStorage.setItem(syncStorageKey, '1');
    } catch {
      // ignore
    }
  };

  // Order Actions (Authenticated Backend Authorization + Atomic Batch Write to orders + orderTracking)
  const createOrder = async (
    orderInput: Omit<Order, 'id' | 'date'> & { paymentProofToken?: string }
  ): Promise<Order> => {
    const { paymentProofToken, ...orderData } = orderInput;
    if (!user || !customerAuthToken || !customerSessionId) {
      setPostLoginRedirect({
        tab: 'checkout',
        mode: directCheckoutItem ? 'buy-now' : 'cart',
        productId: directCheckoutItem?.productId,
        productName: directCheckoutItem?.name || 'Cart Checkout'
      });
      setAccountSubTab('orders');
      setActiveTabState('account');
      addToast('ऑर्डर करने के लिए कृपया WhatsApp OTP से लॉगिन करें।', 'error');
      throw new Error('Authentication required before placing order.');
    }

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const newId = `KYG-802219-${randomSuffix}`;
    const today = new Date().toISOString().split('T')[0];

    const sanitizedItems: OrderItem[] = orderData.items.map((item) => {
      const cleanCustom = item.customization
        ? stripUndefined({
            uploadedImageUrl: item.customization.uploadedImageUrl,
            uploadedImageName: item.customization.uploadedImageName,
            customText: item.customization.customText,
            selectedColor: item.customization.selectedColor,
            selectedSize: item.customization.selectedSize,
            specialInstructions: item.customization.specialInstructions
          })
        : undefined;

      const orderItem: OrderItem = {
        productId: String(item.productId).slice(0, 128),
        name: String(item.name).slice(0, 160),
        price: Math.max(0, Number(item.price) || 0),
        quantity: Math.max(1, Math.round(Number(item.quantity) || 1)),
        image: String(item.image || '').slice(0, 450000)
      };

      if (cleanCustom && Object.keys(cleanCustom).length > 0) {
        orderItem.customization = cleanCustom;
      }
      return orderItem;
    });

    const cleanShipping = stripUndefined({
      fullName: String(orderData.shippingAddress.fullName).trim().slice(0, 120),
      mobile: String(orderData.shippingAddress.mobile).trim().slice(0, 20),
      email: orderData.shippingAddress.email?.trim()
        ? orderData.shippingAddress.email.trim().slice(0, 160)
        : undefined,
      houseAddress: String(orderData.shippingAddress.houseAddress).trim().slice(0, 300),
      villageTown: String(orderData.shippingAddress.villageTown).trim().slice(0, 120),
      district: String(orderData.shippingAddress.district).trim().slice(0, 120),
      state: String(orderData.shippingAddress.state).trim().slice(0, 120),
      pinCode: String(orderData.shippingAddress.pinCode).trim().slice(0, 12),
      deliveryType: orderData.shippingAddress.deliveryType
    });

    // Server-side Backend Authorization Check (blocks unauthenticated / logged-out orders & verifies payment proofs)
    let authProof: {
      sessionId: string;
      verifiedMobile: string;
      orderVerificationToken: string;
      verifiedPaymentStatus: 'Pending' | 'Paid';
      paymentReference?: string;
      razorpayOrderId?: string;
      paymentMode?: 'test' | 'live' | 'unconfigured';
    };
    try {
      const authRes = await fetch(apiUrl('/api/orders/authorize'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerAuthToken}`
        },
        credentials: API_FETCH_CREDENTIALS,
        body: JSON.stringify({
          orderId: newId,
          customerMobile: cleanShipping.mobile,
          items: sanitizedItems.map((i) => ({
            productId: i.productId,
            price: i.price,
            quantity: i.quantity
          })),
          subtotal: Math.max(0, Number(orderData.subtotal) || 0),
          discount: Math.max(0, Number(orderData.discount) || 0),
          shipping: Math.max(0, Number(orderData.shipping) || 0),
          total: Math.max(0, Number(orderData.total) || 0),
          paymentMethod: orderData.paymentMethod,
          deliveryType: cleanShipping.deliveryType,
          ...(paymentProofToken ? { paymentProofToken } : {})
        })
      });

      const authData = await authRes.json().catch(() => ({}));
      if (!authRes.ok || !authData?.authorized || !authData?.orderVerificationToken) {
        if (authRes.status === 401) {
          setCustomerAuthToken(null);
          setCustomerSessionId(null);
          setUser(null);
          setPostLoginRedirect({
            tab: 'checkout',
            mode: directCheckoutItem ? 'buy-now' : 'cart',
            productId: directCheckoutItem?.productId,
            productName: directCheckoutItem?.name || 'Cart Checkout'
          });
          setAccountSubTab('orders');
          setActiveTabState('account');
        }
        const errMsg =
          typeof authData?.error === 'string'
            ? authData.error
            : 'आपका लॉगिन सत्र समाप्त हो गया है। कृपया पुनः WhatsApp OTP से लॉगिन करें।';
        addToast(errMsg, 'error');
        throw new Error(errMsg);
      }

      authProof = {
        sessionId: String(authData.sessionId),
        verifiedMobile: String(authData.verifiedMobile),
        orderVerificationToken: String(authData.orderVerificationToken),
        verifiedPaymentStatus: authData.verifiedPaymentStatus === 'Paid' ? 'Paid' : 'Pending',
        paymentReference: typeof authData.paymentReference === 'string' ? authData.paymentReference : undefined,
        razorpayOrderId: typeof authData.razorpayOrderId === 'string' ? authData.razorpayOrderId : undefined,
        paymentMode:
          authData.paymentMode === 'test' || authData.paymentMode === 'live'
            ? authData.paymentMode
            : undefined
      };
    } catch (err) {
      if (err instanceof Error && err.message) {
        throw err;
      }
      addToast('Could not verify order session with server. Please try again.', 'error');
      throw new Error('Order authorization failed.');
    }

    const finalPaymentStatus: 'Pending' | 'Paid' = authProof.verifiedPaymentStatus;
    const resolvedTrackingNumber = authProof.paymentReference
      ? `RZP-${authProof.paymentReference}`
      : orderData.trackingNumber
      ? String(orderData.trackingNumber).slice(0, 100)
      : undefined;

    const invoiceNumber = `INV-${newId}`;
    const invoiceDate = today;
    const rawSnapshot = buildDocumentSettingsFromStore(storeSettings);
    const activeThemeSnapshot = sanitizeInvoiceThemeConfig(activeDefaultTheme);
    const documentSettingsSnapshot = stripUndefined({
      ownerName: rawSnapshot.ownerName.slice(0, 120),
      businessName: rawSnapshot.businessName.slice(0, 120),
      businessLogo:
        rawSnapshot.businessLogo && rawSnapshot.businessLogo.length <= 120000
          ? rawSnapshot.businessLogo
          : undefined,
      warehouseAddress: rawSnapshot.warehouseAddress.slice(0, 400),
      mobileNumber: rawSnapshot.mobileNumber.slice(0, 20),
      whatsappNumber: rawSnapshot.whatsappNumber.slice(0, 20),
      businessEmail: rawSnapshot.businessEmail?.slice(0, 160),
      businessWebsite: rawSnapshot.businessWebsite?.slice(0, 200),
      gstNumber: rawSnapshot.gstNumber?.slice(0, 40),
      bankName: rawSnapshot.bankName?.slice(0, 120),
      bankAccountNumber: rawSnapshot.bankAccountNumber?.slice(0, 60),
      bankIfsc: rawSnapshot.bankIfsc?.slice(0, 30),
      upiId: rawSnapshot.upiId?.slice(0, 100),
      defaultGstRate:
        typeof rawSnapshot.defaultGstRate === 'number'
          ? Math.max(0, Math.min(50, rawSnapshot.defaultGstRate))
          : undefined,
      invoiceTerms: rawSnapshot.invoiceTerms?.slice(0, 800),
      socialInstagram: rawSnapshot.socialInstagram?.slice(0, 160),
      socialFacebook: rawSnapshot.socialFacebook?.slice(0, 160),
      socialYoutube: rawSnapshot.socialYoutube?.slice(0, 160),
      invoiceDesign: rawSnapshot.invoiceDesign,
      shippingLabelDesign: rawSnapshot.shippingLabelDesign,
      shippingLabelFormat: rawSnapshot.shippingLabelFormat,
      signatureImage:
        rawSnapshot.signatureImage && rawSnapshot.signatureImage.length <= 120000
          ? rawSnapshot.signatureImage
          : undefined,
      stampImage:
        rawSnapshot.stampImage && rawSnapshot.stampImage.length <= 120000
          ? rawSnapshot.stampImage
          : undefined,
      invoiceFooter: rawSnapshot.invoiceFooter.slice(0, 400)
    });

    const newOrder: Order = {
      ...orderData,
      id: newId,
      date: today,
      invoiceNumber,
      invoiceDate,
      shippingAddress: cleanShipping,
      items: sanitizedItems,
      status: 'Pending',
      paymentStatus: finalPaymentStatus,
      trackingNumber: resolvedTrackingNumber,
      customerSessionId: authProof.sessionId,
      verifiedMobile: authProof.verifiedMobile,
      otpVerified: true,
      orderVerificationToken: authProof.orderVerificationToken,
      documentSettingsSnapshot,
      invoiceThemeId: activeThemeSnapshot.id,
      invoiceThemeSnapshot: activeThemeSnapshot,
      gstRate: rawSnapshot.defaultGstRate ?? 0,
      ...(authProof.paymentReference ? { razorpayPaymentId: authProof.paymentReference } : {}),
      ...(authProof.razorpayOrderId ? { razorpayOrderId: authProof.razorpayOrderId } : {}),
      ...(authProof.paymentMode ? { paymentMode: authProof.paymentMode } : {})
    };

    const orderDocPayload = stripUndefined({
      id: newId,
      date: today,
      invoiceNumber: invoiceNumber.slice(0, 80),
      invoiceDate,
      customerName: String(orderData.customerName).trim().slice(0, 120),
      customerMobile: String(orderData.customerMobile).trim().slice(0, 20),
      customerEmail: orderData.customerEmail?.trim()
        ? orderData.customerEmail.trim().slice(0, 160)
        : undefined,
      shippingAddress: cleanShipping,
      items: sanitizedItems,
      subtotal: Math.max(0, Number(orderData.subtotal) || 0),
      discount: Math.max(0, Number(orderData.discount) || 0),
      shipping: Math.max(0, Number(orderData.shipping) || 0),
      total: Math.max(0, Number(orderData.total) || 0),
      status: 'Pending',
      paymentMethod: orderData.paymentMethod,
      paymentStatus: finalPaymentStatus,
      trackingNumber: resolvedTrackingNumber,
      whatsappOrdered:
        typeof orderData.whatsappOrdered === 'boolean' ? orderData.whatsappOrdered : undefined,
      customerSessionId: authProof.sessionId,
      verifiedMobile: authProof.verifiedMobile,
      otpVerified: true,
      orderVerificationToken: authProof.orderVerificationToken,
      razorpayPaymentId: authProof.paymentReference
        ? String(authProof.paymentReference).slice(0, 128)
        : undefined,
      razorpayOrderId: authProof.razorpayOrderId
        ? String(authProof.razorpayOrderId).slice(0, 128)
        : undefined,
      paymentMode: authProof.paymentMode,
      documentSettingsSnapshot,
      invoiceThemeId: activeThemeSnapshot.id,
      invoiceThemeSnapshot: activeThemeSnapshot,
      gstRate: rawSnapshot.defaultGstRate ?? 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    const itemSummary = sanitizedItems
      .map((i) => `${i.quantity}x ${i.name}`)
      .join(', ')
      .slice(0, 300);

    const trackingDocPayload = stripUndefined({
      orderId: newId,
      date: today,
      status: 'Pending',
      trackingNumber: resolvedTrackingNumber,
      itemSummary,
      total: Math.max(0, Number(orderData.total) || 0),
      paymentMethod: orderData.paymentMethod,
      paymentStatus: finalPaymentStatus,
      citySummary: `${cleanShipping.villageTown}, ${cleanShipping.district}`.slice(0, 120),
      customerSessionId: authProof.sessionId,
      otpVerified: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    try {
      await ensureCustomerSessionDoc(
        authProof.sessionId,
        authProof.verifiedMobile,
        orderDocPayload.customerName
      );

      const batch = writeBatch(db);
      batch.set(doc(db, 'orders', newId), orderDocPayload);
      batch.set(doc(db, 'orderTracking', newId), trackingDocPayload);
      await batch.commit();

      const custId = `cust-${cleanShipping.mobile.replace(/\D/g, '')}-${Date.now().toString(36)}`;
      void setDoc(
        doc(db, 'customers', custId),
        stripUndefined({
          id: custId,
          name: orderDocPayload.customerName,
          mobile: orderDocPayload.customerMobile,
          email: orderDocPayload.customerEmail,
          city: `${cleanShipping.villageTown}, ${cleanShipping.district}`.slice(0, 120),
          customerSessionId: authProof.sessionId,
          otpVerified: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        })
      ).catch(() => {});

      void logActivity(
        'New Order Received',
        `Order ${newId} • ${orderDocPayload.customerName}`,
        `${itemSummary} (${orderData.paymentMethod})`,
        {
          amount: orderDocPayload.total,
          refId: newId,
          customerSessionId: authProof.sessionId
        }
      );

      setMyLocalOrders((prev) => [newOrder, ...prev]);
      setDirectCheckoutItem(null);
      clearCart();
      setAppliedCoupon(null);
      addToast(`Order #${newId} placed successfully! 🎉`, 'success');
      return newOrder;
    } catch (error) {
      addToast('Could not submit order to server. Please verify all fields and try again.', 'error');
      handleFirestoreError(error, OperationType.CREATE, `orders/${newId}`);
      throw error;
    }
  };

  const updateOrderDetails = async (
    orderId: string,
    updates: {
      status?: OrderStatus;
      paymentStatus?: 'Pending' | 'Paid' | 'Refunded';
      trackingNumber?: string;
    }
  ): Promise<boolean> => {
    if (!isCloudAdminReady) {
      addToast('Please connect Admin Cloud Save first to update orders.', 'error');
      return false;
    }

    try {
      const batch = writeBatch(db);
      const orderUpdates: Record<string, unknown> = {
        updatedAt: serverTimestamp()
      };
      if (updates.status !== undefined) orderUpdates.status = updates.status;
      if (updates.trackingNumber !== undefined) {
        orderUpdates.trackingNumber = updates.trackingNumber.trim().slice(0, 100);
      }
      if (updates.paymentStatus !== undefined) {
        orderUpdates.paymentStatus = updates.paymentStatus;
      } else if (updates.status === 'Delivered') {
        orderUpdates.paymentStatus = 'Paid';
      }

      batch.update(doc(db, 'orders', orderId), orderUpdates);
      batch.update(doc(db, 'orderTracking', orderId), orderUpdates);
      await batch.commit();

      const targetOrder = orders.find((o) => o.id === orderId);
      if (updates.status === 'Delivered') {
        void logActivity(
          'Order Delivered',
          `Delivered ${orderId}`,
          `${targetOrder?.customerName || 'Customer'}`,
          { amount: targetOrder?.total, refId: orderId }
        );
      } else if (updates.paymentStatus === 'Paid') {
        void logActivity(
          'Payment Received',
          `Payment settled for ${orderId}`,
          `${targetOrder?.paymentMethod || 'Online'}`,
          { amount: targetOrder?.total, refId: orderId }
        );
      }

      addToast(`Order #${orderId} updated!`, 'success');
      return true;
    } catch (error) {
      addToast('Failed to update order in database.', 'error');
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
      return false;
    }
  };

  const updateOrderStatus = async (
    orderId: string,
    status: OrderStatus,
    trackingNumber?: string
  ): Promise<boolean> => {
    return updateOrderDetails(orderId, { status, trackingNumber });
  };

  const deleteOrder = async (orderId: string): Promise<boolean> => {
    if (!isCloudAdminReady) {
      addToast('Please connect Admin Cloud Save first.', 'error');
      return false;
    }
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'orders', orderId));
      batch.delete(doc(db, 'orderTracking', orderId));
      await batch.commit();
      addToast(`Order #${orderId} deleted.`, 'info');
      return true;
    } catch (error) {
      addToast('Failed to delete order.', 'error');
      handleFirestoreError(error, OperationType.DELETE, `orders/${orderId}`);
      return false;
    }
  };

  const lookupOrderTracking = async (orderId: string): Promise<OrderTrackingInfo | null> => {
    const cleaned = orderId.trim().toUpperCase();
    if (!cleaned) return null;

    // 1. Check in-memory orders first (admin or current customer session)
    const localMatch = orders.find(
      (o) =>
        o.id.toUpperCase() === cleaned ||
        o.customerMobile === orderId.trim() ||
        (o.trackingNumber && o.trackingNumber.toUpperCase() === cleaned)
    );
    if (localMatch) {
      return {
        orderId: localMatch.id,
        date: localMatch.date,
        status: localMatch.status,
        trackingNumber: localMatch.trackingNumber,
        itemSummary: localMatch.items.map((i) => `${i.quantity}x ${i.name}`).join(', '),
        total: localMatch.total,
        paymentMethod: localMatch.paymentMethod,
        paymentStatus: localMatch.paymentStatus,
        citySummary: `${localMatch.shippingAddress.villageTown}, ${localMatch.shippingAddress.district}`
      };
    }

    // 2. Public exact-ID lookup via non-PII orderTracking/{orderId}
    if (!/^[a-zA-Z0-9_-]+$/.test(cleaned)) return null;
    try {
      const snap = await getDoc(doc(db, 'orderTracking', cleaned));
      if (!snap.exists()) return null;
      const raw = snap.data();
      return {
        orderId: String(raw.orderId || snap.id),
        date: String(raw.date || ''),
        status: (raw.status as OrderStatus) || 'Order Placed',
        trackingNumber: raw.trackingNumber ? String(raw.trackingNumber) : undefined,
        itemSummary: String(raw.itemSummary || ''),
        total: Number(raw.total ?? 0),
        paymentMethod: String(raw.paymentMethod || ''),
        paymentStatus: String(raw.paymentStatus || ''),
        citySummary: raw.citySummary ? String(raw.citySummary) : undefined
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `orderTracking/${cleaned}`);
      return null;
    }
  };

  // Coupon Actions
  const addCoupon = async (coupon: Omit<Coupon, 'id'>): Promise<boolean> => {
    if (!isCloudAdminReady) {
      addToast('Please connect Admin Cloud Save first.', 'error');
      return false;
    }

    const minVal = Math.max(0, Number(coupon.minOrderValue ?? coupon.minOrderAmount ?? 0));
    const couponId = `cp-${Date.now()}`;

    try {
      await ensureCouponsMaterialized();
      await setDoc(
        doc(db, 'coupons', couponId),
        stripUndefined({
          id: couponId,
          code: coupon.code.toUpperCase().trim().slice(0, 40),
          discountPercentage: Math.min(95, Math.max(1, Number(coupon.discountPercentage))),
          minOrderValue: minVal,
          minOrderAmount: minVal,
          description: (coupon.description || '').slice(0, 300),
          isActive: coupon.isActive ?? true,
          expiresAt: coupon.expiresAt ? String(coupon.expiresAt).slice(0, 40) : undefined,
          createdAt: serverTimestamp()
        })
      );
      addToast(`Coupon "${coupon.code.toUpperCase()}" saved!`, 'success');
      return true;
    } catch (error) {
      addToast('Failed to save coupon.', 'error');
      handleFirestoreError(error, OperationType.CREATE, `coupons/${couponId}`);
      return false;
    }
  };

  const toggleCouponStatus = async (id: string, isActive: boolean): Promise<boolean> => {
    if (!isCloudAdminReady) {
      addToast('Please connect Admin Cloud Save first.', 'error');
      return false;
    }
    try {
      await ensureCouponsMaterialized();
      await updateDoc(doc(db, 'coupons', id), { isActive });
      addToast(`Coupon ${isActive ? 'activated' : 'paused'}.`, 'info');
      return true;
    } catch (error) {
      addToast('Failed to update coupon.', 'error');
      handleFirestoreError(error, OperationType.UPDATE, `coupons/${id}`);
      return false;
    }
  };

  const deleteCoupon = async (idOrCode: string): Promise<boolean> => {
    if (!isCloudAdminReady) {
      addToast('Please connect Admin Cloud Save first.', 'error');
      return false;
    }

    try {
      await ensureCouponsMaterialized(idOrCode);
      const target = coupons.find((c) => c.id === idOrCode || c.code === idOrCode);
      const docId = target?.id || idOrCode;
      await deleteDoc(doc(db, 'coupons', docId));
      addToast(`Removed coupon ${target?.code || idOrCode}`, 'info');
      return true;
    } catch (error) {
      addToast('Failed to delete coupon.', 'error');
      handleFirestoreError(error, OperationType.DELETE, `coupons/${idOrCode}`);
      return false;
    }
  };

  // Review Actions
  const submitReview = async (review: {
    productId: string;
    productName: string;
    customerName: string;
    rating: number;
    comment: string;
    status?: 'Pending' | 'Approved' | 'Hidden';
  }): Promise<boolean> => {
    const revId = `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'reviews', revId), {
        id: revId,
        productId: review.productId.slice(0, 128),
        productName: review.productName.slice(0, 160),
        customerName: review.customerName.trim().slice(0, 120),
        rating: Math.min(5, Math.max(1, Number(review.rating) || 5)),
        comment: review.comment.trim().slice(0, 1000),
        status: isCloudAdminReady ? review.status || 'Approved' : 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      addToast('Review saved!', 'success');
      return true;
    } catch (error) {
      addToast('Failed to submit review.', 'error');
      handleFirestoreError(error, OperationType.CREATE, `reviews/${revId}`);
      return false;
    }
  };

  const updateReviewStatus = async (
    id: string,
    updates: { status?: 'Pending' | 'Approved' | 'Hidden'; adminReply?: string }
  ): Promise<boolean> => {
    if (!isCloudAdminReady) {
      addToast('Please connect Admin Cloud Save first.', 'error');
      return false;
    }
    try {
      const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
      if (updates.status !== undefined) payload.status = updates.status;
      if (updates.adminReply !== undefined) payload.adminReply = updates.adminReply.slice(0, 500);
      await updateDoc(doc(db, 'reviews', id), payload);
      addToast('Review updated!', 'success');
      return true;
    } catch (error) {
      addToast('Failed to update review.', 'error');
      handleFirestoreError(error, OperationType.UPDATE, `reviews/${id}`);
      return false;
    }
  };

  const deleteReview = async (id: string): Promise<boolean> => {
    if (!isCloudAdminReady) {
      addToast('Please connect Admin Cloud Save first.', 'error');
      return false;
    }
    try {
      await deleteDoc(doc(db, 'reviews', id));
      addToast('Review removed.', 'info');
      return true;
    } catch (error) {
      addToast('Failed to delete review.', 'error');
      handleFirestoreError(error, OperationType.DELETE, `reviews/${id}`);
      return false;
    }
  };

  const applyCoupon = (code: string): boolean => {
    const cleanedCode = code.trim().toUpperCase();
    const festivalCouponMatches =
      isFestivalThemeActive &&
      festivalSettings.couponCode.trim().toUpperCase() === cleanedCode &&
      festivalSettings.discountPercentage > 0;

    const found =
      coupons.find((c) => c.code === cleanedCode && c.isActive !== false) ||
      (festivalCouponMatches
        ? {
            id: `festival-${festivalSettings.activeFestivalId}`,
            code: cleanedCode,
            discountPercentage: festivalSettings.discountPercentage,
            minOrderValue: 0,
            minOrderAmount: 0,
            description: `${activeFestivalPreset.nameEnglish} Special: ${festivalSettings.offerTitle}`,
            isActive: true,
            expiresAt: festivalSettings.endDate || undefined
          }
        : undefined);

    if (!found) {
      addToast('Invalid or inactive coupon code.', 'error');
      return false;
    }
    const activeTotal = directCheckoutItem
      ? directCheckoutItem.price * directCheckoutItem.quantity
      : cartTotal;
    const minReq = found.minOrderValue ?? found.minOrderAmount ?? 0;
    if (activeTotal > 0 && activeTotal < minReq) {
      addToast(`Minimum order value of ₹${minReq} required for this coupon`, 'error');
      return false;
    }
    setAppliedCoupon(found);
    addToast(`Coupon "${found.code}" applied! You saved ${found.discountPercentage}%`, 'success');
    return true;
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    addToast('Coupon removed', 'info');
  };

  // Existing Mobile OTP Customer Auth Actions (Preserved & Integrated with Server Session)
  const findRegisteredUser = (mobile: string): UserProfile | undefined => {
    const cleanMobile = mobile.replace(/\D/g, '');
    return registeredUsers.find((u) => u.mobile.replace(/\D/g, '') === cleanMobile);
  };

  const login = (
    mobile: string,
    name?: string,
    authSession?: { token: string; sessionId: string }
  ) => {
    if (!authSession?.token || !authSession?.sessionId) {
      addToast('कृपया पहले 4-Digit WhatsApp OTP सत्यापित करें।', 'error');
      return;
    }

    const cleanMobile = mobile.replace(/\D/g, '');
    const existing = findRegisteredUser(cleanMobile);

    setCustomerAuthToken(authSession.token);
    setCustomerSessionId(authSession.sessionId);

    const finishPostLoginNavigation = () => {
      if (postLoginRedirect) {
        const target = postLoginRedirect;
        setPostLoginRedirect(null);
        if (target.productId) {
          setSelectedProductIdState(target.productId);
        }
        setActiveTabState(target.tab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    if (existing) {
      const preferredName = name?.trim();
      const resolvedUser: UserProfile =
        preferredName && preferredName !== existing.name
          ? { ...existing, name: preferredName }
          : existing;
      if (resolvedUser !== existing) {
        setRegisteredUsers((prev) => {
          const updated = prev.map((u) => (u.id === existing.id ? resolvedUser : u));
          localStorage.setItem('klassy_registered_customers', JSON.stringify(updated));
          return updated;
        });
      }
      setUser(resolvedUser);
      void ensureCustomerSessionDoc(authSession.sessionId, cleanMobile, resolvedUser.name).catch(
        () => {}
      );
      addToast(`स्वागत है ${resolvedUser.name}! लॉगिन सफल रहा।`, 'success');
      finishPostLoginNavigation();
      return;
    }

    const customerName = name?.trim() || `Customer ${cleanMobile.slice(-4)}`;
    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      name: customerName,
      mobile: cleanMobile,
      role: 'customer',
      savedAddresses: [
        {
          fullName: customerName,
          mobile: cleanMobile,
          houseAddress: 'Main Road',
          villageTown: 'Rajpur',
          district: 'Rohtas',
          state: 'Bihar',
          pinCode: '802219',
          deliveryType: 'delivery'
        }
      ]
    };

    setRegisteredUsers((prev) => {
      const updated = [newUser, ...prev];
      localStorage.setItem('klassy_registered_customers', JSON.stringify(updated));
      return updated;
    });
    setUser(newUser);

    void ensureCustomerSessionDoc(authSession.sessionId, cleanMobile, customerName)
      .then(() => {
        const custId = `cust-${cleanMobile}-${Date.now().toString(36)}`;
        void setDoc(doc(db, 'customers', custId), {
          id: custId,
          name: customerName.slice(0, 120),
          mobile: cleanMobile.slice(0, 20),
          city: 'Rajpur, Rohtas',
          customerSessionId: authSession.sessionId,
          otpVerified: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        }).catch(() => {});

        void logActivity(
          'New Customer Registered',
          `Registered ${customerName}`,
          `Mobile: +91 ${cleanMobile}`,
          { refId: custId, customerSessionId: authSession.sessionId }
        );
      })
      .catch(() => {});

    addToast(`सत्यापन सफल! स्वागत है ${customerName} 🎉`, 'success');
    finishPostLoginNavigation();
  };

  const logout = async () => {
    const token = customerAuthToken;
    setCustomerAuthToken(null);
    setCustomerSessionId(null);
    setUser(null);
    setPostLoginRedirect(null);
    localStorage.removeItem('klassy_auth_user');

    try {
      await fetch(apiUrl('/api/customer-auth/logout'), {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: API_FETCH_CREDENTIALS
      });
    } catch {
      // ignore network error; local session is cleared
    }

    if (activeTab === 'checkout') {
      setAccountSubTab('orders');
      setActiveTabState('account');
    }

    addToast('लॉगआउट सफलतापूर्वक हो गया (Logged out successfully)', 'info');
  };

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    if (user) {
      setUser({ ...user, ...updates });
      addToast('Profile updated successfully', 'success');
    }
  };

  // Shareable Product Link
  const getProductUrl = (productId: string): string => {
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}/?product=${encodeURIComponent(productId)}`;
  };

  // Direct Product WhatsApp Action (Product Name + Product Link pre-filled)
  const openProductWhatsApp = (
    product: Product,
    options?: {
      quantity?: number;
      selectedColor?: string;
      selectedSize?: string;
      customizationSummary?: string;
    }
  ) => {
    const productLink = getProductUrl(product.id);
    const qty = options?.quantity && options.quantity > 1 ? ` (Qty: ${options.quantity})` : '';
    const variantParts = [
      options?.selectedColor ? `Color: ${options.selectedColor}` : null,
      options?.selectedSize ? `Size: ${options.selectedSize}` : null,
      options?.customizationSummary || null
    ].filter(Boolean);

    const textLines = [
      `Namaste *KLASSY PRINT*! 👋`,
      `I want to order this product:`,
      ``,
      `*Product Name:* ${product.name}${qty}`,
      `*Price:* ₹${product.price * (options?.quantity || 1)}`,
      variantParts.length > 0 ? `*Options:* ${variantParts.join(' | ')}` : null,
      `*Product Link:* ${productLink}`,
      ``,
      `Please confirm availability and customization details!`
    ].filter((line) => line !== null);

    const encoded = encodeURIComponent(textLines.join('\n'));
    const waNumber = (storeSettings.whatsappNumber || STORE_INFO.whatsapp).replace(/\D/g, '').slice(-10);
    const whatsappUrl = `https://wa.me/91${waNumber}?text=${encoded}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    addToast('Opening WhatsApp with product details...', 'info');
  };

  // WhatsApp Order Helper
  const sendWhatsAppOrder = (details: {
    customerName?: string;
    productName: string;
    quantity: number;
    customizationSummary?: string;
    totalAmount: number;
    address?: string;
    productUrl?: string;
  }) => {
    const brandName = storeSettings.businessName || 'KLASSY PRINT';
    const text = `*New Order Inquiry - ${brandName}* 🎁
----------------------------------
*Customer:* ${details.customerName || 'Customer'}
*Item:* ${details.productName}
*Quantity:* ${details.quantity}
${details.productUrl ? `*Product Link:* ${details.productUrl}\n` : ''}${details.customizationSummary ? `*Details:* ${details.customizationSummary}\n` : ''}*Total Estimate:* ₹${details.totalAmount}
${details.address ? `*Delivery To:* ${details.address}\n` : ''}----------------------------------
“आपकी यादें, हमारे प्रिंट में ❤️”
Please confirm order and payment details!`;

    const encodedText = encodeURIComponent(text);
    const waNumber = (storeSettings.whatsappNumber || STORE_INFO.whatsapp).replace(/\D/g, '').slice(-10);
    const whatsappUrl = `https://wa.me/91${waNumber}?text=${encodedText}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    addToast('Opening WhatsApp chat with Klassy Print team...', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        storeTimings,
        updateStoreTimings,
        storeSettings,
        updateStoreSettings,
        festivalSettings,
        activeFestivalPreset,
        isFestivalThemeActive,
        userFestivalAnimationEnabled,
        effectiveFestivalAnimationsEnabled,
        toggleUserFestivalAnimation,
        updateFestivalSettings,
        firebaseUser,
        isAuthReady,
        isCloudAdminReady,
        isCompletingAdminRecovery,
        setIsCompletingAdminRecovery,
        isProductsLoading,
        connectAdminCloudSync,
        disconnectAdminCloudSync,
        products,
        lastProductError,
        clearProductError,
        addProduct,
        duplicateProduct,
        bulkAddProducts,
        updateProduct,
        deleteProduct,
        trackProductView,
        categories,
        addCategory,
        updateCategory,
        deleteCategory,
        banners,
        addBanner,
        updateBanner,
        deleteBanner,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartTotal,
        cartCount,
        directCheckoutItem,
        setDirectCheckoutItem,
        startBuyNow,
        proceedToCheckout,
        wishlist,
        toggleWishlist,
        isInWishlist,
        orders,
        createOrder,
        updateOrderStatus,
        updateOrderDetails,
        deleteOrder,
        lookupOrderTracking,
        customInvoiceThemes,
        allInvoiceThemes,
        activeDefaultTheme,
        setDefaultInvoiceTheme,
        saveCustomInvoiceTheme,
        deleteCustomInvoiceTheme,
        toggleFavoriteTheme,
        recordRecentTheme,
        updateOrderInvoiceDetails,
        coupons,
        addCoupon,
        toggleCouponStatus,
        deleteCoupon,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        cloudCustomers,
        reviews,
        submitReview,
        updateReviewStatus,
        deleteReview,
        adminActivities,
        user,
        customerAuthToken,
        isCustomerAuthenticated,
        isCustomerSessionChecking,
        postLoginRedirect,
        clearPostLoginRedirect,
        registeredUsers,
        findRegisteredUser,
        login,
        logout,
        updateUserProfile,
        activeTab,
        setActiveTab,
        accountSubTab,
        setAccountSubTab,
        openWishlist,
        selectedProductId,
        setSelectedProductId,
        customizerProduct,
        setCustomizerProduct,
        quickViewProduct,
        setQuickViewProduct,
        searchQuery,
        setSearchQuery,
        selectedCategoryFilter,
        setSelectedCategoryFilter,
        toasts,
        addToast,
        removeToast,
        getProductUrl,
        openProductWhatsApp,
        sendWhatsAppOrder
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
