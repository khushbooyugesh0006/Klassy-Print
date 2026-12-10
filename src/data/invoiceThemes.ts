import {
  InvoiceBodyArchitecture,
  InvoiceColorGroup,
  InvoiceCustomerPosition,
  InvoiceFontFamily,
  InvoiceFooterLayout,
  InvoiceHeaderPosition,
  InvoiceHeaderStyle,
  InvoiceLogoPosition,
  InvoiceOrientation,
  InvoicePaymentLayout,
  InvoiceSignaturePosition,
  InvoiceTableLayout,
  InvoiceThemeCategory,
  InvoiceThemeConfig,
  InvoiceThemeStyleTag,
  InvoiceTitlePosition
} from '../types';

export interface InvoiceCategoryMeta {
  category: InvoiceThemeCategory;
  count: number;
  description: string;
  accentHex: string;
}

export const INVOICE_THEME_CATEGORIES: InvoiceCategoryMeta[] = [
  {
    category: 'Classic Blue',
    count: 15,
    description: 'Signature blue hospitality, architectural, and trusted retail layouts',
    accentHex: '#1D4ED8'
  },
  {
    category: 'Premium Black & Gold',
    count: 10,
    description: 'High-contrast obsidian & metallic gold executive billing',
    accentHex: '#CA8A04'
  },
  {
    category: 'Modern Minimal',
    count: 10,
    description: 'Clean Swiss typography, airy margins, and crisp ink-friendly grids',
    accentHex: '#334155'
  },
  {
    category: 'Corporate Business',
    count: 10,
    description: 'Enterprise procurement, B2B ledger, and agency-ready invoices',
    accentHex: '#0F172A'
  },
  {
    category: 'Royal Purple',
    count: 10,
    description: 'Rich amethyst, plum, and lavender boutique gift presentations',
    accentHex: '#7C3AED'
  },
  {
    category: 'Green & White',
    count: 10,
    description: 'Fresh emerald, sage, and botanical white clean templates',
    accentHex: '#059669'
  },
  {
    category: 'Red & White',
    count: 10,
    description: 'Bold crimson, ruby, and vermilion high-impact retail statements',
    accentHex: '#DC2626'
  },
  {
    category: 'Gradient Modern',
    count: 10,
    description: 'Contemporary dual-tone gradient headers & vibrant studio banners',
    accentHex: '#4F46E5'
  },
  {
    category: 'Luxury Premium',
    count: 10,
    description: 'Editorial serif crests, ivory vellum, and bespoke atelier bills',
    accentHex: '#92400E'
  },
  {
    category: 'GST Business Invoice',
    count: 10,
    description: 'Structured Indian GSTIN, CGST/SGST tax breakdown, and HSN-ready ledgers',
    accentHex: '#0369A1'
  },
  {
    category: 'Creative Invoice',
    count: 10,
    description: 'Asymmetric rails, studio sidebars, playful frames, and maker bills',
    accentHex: '#DB2777'
  },
  {
    category: 'Simple Professional',
    count: 10,
    description: 'Fast-reading everyday business statements balanced for any printer',
    accentHex: '#475569'
  }
];

interface PaletteSwatch {
  primary: string;
  secondary: string;
  background: string;
  text: string;
  header: string;
  headerText: string;
  tableHeader: string;
  tableHeaderText: string;
  border: string;
  footer: string;
  footerText: string;
  accentTint: string;
}

interface StructuralBlueprint {
  styleTag: InvoiceThemeStyleTag;
  fontFamily: InvoiceFontFamily;
  fontSize: 'xs' | 'sm' | 'md' | 'lg';
  headingSize: 'sm' | 'md' | 'lg' | 'xl';
  textWeight: 'normal' | 'medium' | 'semibold' | 'bold';
  textAlignment: 'left' | 'center' | 'right';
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
  orientation?: InvoiceOrientation;
  showTaxGst?: boolean;
  showBankDetails?: boolean;
  showUpiDetails?: boolean;
  showSocialIcons?: boolean;
  showTerms?: boolean;
  headingText?: string;
}

const BLUEPRINTS: StructuralBlueprint[] = [
  // 0: Classic Split Blue Hospitality / Retail ("Brew & Brunch" Style)
  {
    styleTag: 'Split',
    fontFamily: 'Plus Jakarta Sans',
    fontSize: 'sm',
    headingSize: 'lg',
    textWeight: 'medium',
    textAlignment: 'left',
    headerStyle: 'split-editorial',
    bodyArchitecture: 'standard',
    headerPosition: 'split',
    logoPosition: 'left',
    titlePosition: 'right',
    customerPosition: 'two-column',
    tableLayout: 'striped',
    paymentLayout: 'two-col-box',
    footerLayout: 'centered',
    signaturePosition: 'left',
    borderRadius: '10px',
    borderStyle: 'solid',
    surfacePattern: 'top-tint',
    headingText: 'INVOICE'
  },
  // 1: Executive Solid Banner
  {
    styleTag: 'Executive',
    fontFamily: 'Outfit',
    fontSize: 'sm',
    headingSize: 'xl',
    textWeight: 'medium',
    textAlignment: 'left',
    headerStyle: 'solid-banner',
    bodyArchitecture: 'top-kpi-cards',
    headerPosition: 'top',
    logoPosition: 'left',
    titlePosition: 'right',
    customerPosition: 'boxed-grid',
    tableLayout: 'solid-header',
    paymentLayout: 'right-card',
    footerLayout: 'accent-strip',
    signaturePosition: 'split-with-stamp',
    borderRadius: '10px',
    borderStyle: 'solid',
    surfacePattern: 'none',
    headingText: 'TAX INVOICE'
  },
  // 2: Left Brand Sidebar Studio
  {
    styleTag: 'Sidebar',
    fontFamily: 'DM Sans',
    fontSize: 'sm',
    headingSize: 'lg',
    textWeight: 'normal',
    textAlignment: 'left',
    headerStyle: 'left-accent-rail',
    bodyArchitecture: 'left-brand-sidebar',
    headerPosition: 'left-rail',
    logoPosition: 'left',
    titlePosition: 'left',
    customerPosition: 'stacked',
    tableLayout: 'clean-hairline',
    paymentLayout: 'inline-strip',
    footerLayout: 'split-bars',
    signaturePosition: 'right',
    borderRadius: '4px',
    borderStyle: 'solid',
    surfacePattern: 'sidebar-wash',
    headingText: 'INVOICE'
  },
  // 3: Centered Crest Boutique
  {
    styleTag: 'Boutique',
    fontFamily: 'Playfair Display',
    fontSize: 'sm',
    headingSize: 'xl',
    textWeight: 'medium',
    textAlignment: 'center',
    headerStyle: 'centered-crest',
    bodyArchitecture: 'boutique-editorial',
    headerPosition: 'centered',
    logoPosition: 'center',
    titlePosition: 'below-header',
    customerPosition: 'two-column',
    tableLayout: 'bordered',
    paymentLayout: 'bottom-panel',
    footerLayout: 'centered',
    signaturePosition: 'center',
    borderRadius: '0px',
    borderStyle: 'double',
    surfacePattern: 'corner-glow',
    headingText: 'RETAIL INVOICE'
  },
  // 4: Gradient Studio Header + Card Rows
  {
    styleTag: 'Creative',
    fontFamily: 'Manrope',
    fontSize: 'sm',
    headingSize: 'lg',
    textWeight: 'semibold',
    textAlignment: 'left',
    headerStyle: 'gradient-banner',
    bodyArchitecture: 'standard',
    headerPosition: 'split',
    logoPosition: 'left',
    titlePosition: 'right',
    customerPosition: 'right-highlight',
    tableLayout: 'card-rows',
    paymentLayout: 'two-col-box',
    footerLayout: 'accent-strip',
    signaturePosition: 'left',
    borderRadius: '16px',
    borderStyle: 'solid',
    surfacePattern: 'corner-glow',
    headingText: 'INVOICE'
  },
  // 5: GST Ledger Pro
  {
    styleTag: 'GST Tax',
    fontFamily: 'Plus Jakarta Sans',
    fontSize: 'xs',
    headingSize: 'md',
    textWeight: 'medium',
    textAlignment: 'left',
    headerStyle: 'framed-box',
    bodyArchitecture: 'gst-ledger',
    headerPosition: 'top',
    logoPosition: 'left',
    titlePosition: 'right',
    customerPosition: 'boxed-grid',
    tableLayout: 'gst-detailed',
    paymentLayout: 'bottom-panel',
    footerLayout: 'bordered-note',
    signaturePosition: 'right',
    borderRadius: '0px',
    borderStyle: 'solid',
    surfacePattern: 'none',
    showTaxGst: true,
    showBankDetails: true,
    showTerms: true,
    headingText: 'GST TAX INVOICE'
  },
  // 6: Swiss Minimal Clean
  {
    styleTag: 'Minimal',
    fontFamily: 'DM Sans',
    fontSize: 'sm',
    headingSize: 'md',
    textWeight: 'normal',
    textAlignment: 'left',
    headerStyle: 'minimal-clean',
    bodyArchitecture: 'standard',
    headerPosition: 'split',
    logoPosition: 'right',
    titlePosition: 'left',
    customerPosition: 'two-column',
    tableLayout: 'clean-hairline',
    paymentLayout: 'inline-strip',
    footerLayout: 'split-bars',
    signaturePosition: 'left',
    borderRadius: '0px',
    borderStyle: 'solid',
    surfacePattern: 'none',
    headingText: 'INVOICE'
  },
  // 7: Corner Ribbon Retail
  {
    styleTag: 'Ribbon',
    fontFamily: 'Outfit',
    fontSize: 'sm',
    headingSize: 'lg',
    textWeight: 'medium',
    textAlignment: 'left',
    headerStyle: 'corner-ribbon',
    bodyArchitecture: 'top-kpi-cards',
    headerPosition: 'split',
    logoPosition: 'left',
    titlePosition: 'right',
    customerPosition: 'boxed-grid',
    tableLayout: 'striped',
    paymentLayout: 'right-card',
    footerLayout: 'centered',
    signaturePosition: 'split-with-stamp',
    borderRadius: '10px',
    borderStyle: 'solid',
    surfacePattern: 'subtle-grid',
    headingText: 'ORDER INVOICE'
  },
  // 8: Double-Rule Corporate Statement
  {
    styleTag: 'Corporate',
    fontFamily: 'Cormorant Garamond',
    fontSize: 'md',
    headingSize: 'xl',
    textWeight: 'semibold',
    textAlignment: 'left',
    headerStyle: 'double-rule',
    bodyArchitecture: 'boutique-editorial',
    headerPosition: 'split',
    logoPosition: 'left',
    titlePosition: 'right',
    customerPosition: 'two-column',
    tableLayout: 'bordered',
    paymentLayout: 'two-col-box',
    footerLayout: 'bordered-note',
    signaturePosition: 'right',
    borderRadius: '4px',
    borderStyle: 'double',
    surfacePattern: 'none',
    headingText: 'COMMERCIAL INVOICE'
  },
  // 9: Top Accent Bar Compact Receipt / Wide Ledger
  {
    styleTag: 'Compact',
    fontFamily: 'JetBrains Mono',
    fontSize: 'xs',
    headingSize: 'md',
    textWeight: 'medium',
    textAlignment: 'left',
    headerStyle: 'top-accent-bar',
    bodyArchitecture: 'compact-receipt',
    headerPosition: 'top',
    logoPosition: 'left',
    titlePosition: 'right',
    customerPosition: 'stacked',
    tableLayout: 'clean-hairline',
    paymentLayout: 'inline-strip',
    footerLayout: 'split-bars',
    signaturePosition: 'left',
    borderRadius: '4px',
    borderStyle: 'dashed',
    surfacePattern: 'subtle-grid',
    headingText: 'BILL / RECEIPT'
  },
  // 10: Wide Landscape Executive Sheet
  {
    styleTag: 'Corporate',
    fontFamily: 'Manrope',
    fontSize: 'sm',
    headingSize: 'lg',
    textWeight: 'medium',
    textAlignment: 'left',
    headerStyle: 'solid-banner',
    bodyArchitecture: 'top-kpi-cards',
    headerPosition: 'split',
    logoPosition: 'left',
    titlePosition: 'right',
    customerPosition: 'boxed-grid',
    tableLayout: 'gst-detailed',
    paymentLayout: 'two-col-box',
    footerLayout: 'split-bars',
    signaturePosition: 'split-with-stamp',
    borderRadius: '10px',
    borderStyle: 'solid',
    surfacePattern: 'top-tint',
    orientation: 'landscape',
    showTaxGst: true,
    headingText: 'LANDSCAPE INVOICE'
  },
  // 11: Framed Bordered Ledger
  {
    styleTag: 'Bordered',
    fontFamily: 'Plus Jakarta Sans',
    fontSize: 'sm',
    headingSize: 'lg',
    textWeight: 'semibold',
    textAlignment: 'left',
    headerStyle: 'framed-box',
    bodyArchitecture: 'standard',
    headerPosition: 'split',
    logoPosition: 'right',
    titlePosition: 'left',
    customerPosition: 'boxed-grid',
    tableLayout: 'bordered',
    paymentLayout: 'bottom-panel',
    footerLayout: 'bordered-note',
    signaturePosition: 'right',
    borderRadius: '4px',
    borderStyle: 'solid',
    surfacePattern: 'none',
    headingText: 'INVOICE'
  },
  // 12: Centered Ribbon Minimal
  {
    styleTag: 'Minimal',
    fontFamily: 'Outfit',
    fontSize: 'sm',
    headingSize: 'lg',
    textWeight: 'normal',
    textAlignment: 'center',
    headerStyle: 'top-accent-bar',
    bodyArchitecture: 'standard',
    headerPosition: 'centered',
    logoPosition: 'center',
    titlePosition: 'below-header',
    customerPosition: 'two-column',
    tableLayout: 'striped',
    paymentLayout: 'inline-strip',
    footerLayout: 'centered',
    signaturePosition: 'center',
    borderRadius: '10px',
    borderStyle: 'solid',
    surfacePattern: 'top-tint',
    headingText: 'INVOICE'
  },
  // 13: Sidebar Tax Statement
  {
    styleTag: 'Sidebar',
    fontFamily: 'Plus Jakarta Sans',
    fontSize: 'xs',
    headingSize: 'lg',
    textWeight: 'medium',
    textAlignment: 'left',
    headerStyle: 'left-accent-rail',
    bodyArchitecture: 'left-brand-sidebar',
    headerPosition: 'left-rail',
    logoPosition: 'left',
    titlePosition: 'right',
    customerPosition: 'right-highlight',
    tableLayout: 'solid-header',
    paymentLayout: 'right-card',
    footerLayout: 'accent-strip',
    signaturePosition: 'split-with-stamp',
    borderRadius: '10px',
    borderStyle: 'solid',
    surfacePattern: 'sidebar-wash',
    showTaxGst: true,
    headingText: 'TAX INVOICE'
  },
  // 14: Asymmetric Architectural Split
  {
    styleTag: 'Executive',
    fontFamily: 'Manrope',
    fontSize: 'sm',
    headingSize: 'xl',
    textWeight: 'bold',
    textAlignment: 'left',
    headerStyle: 'gradient-banner',
    bodyArchitecture: 'top-kpi-cards',
    headerPosition: 'split',
    logoPosition: 'left',
    titlePosition: 'right',
    customerPosition: 'two-column',
    tableLayout: 'card-rows',
    paymentLayout: 'bottom-panel',
    footerLayout: 'split-bars',
    signaturePosition: 'right',
    borderRadius: '16px',
    borderStyle: 'solid',
    surfacePattern: 'subtle-grid',
    headingText: 'OFFICIAL INVOICE'
  }
];

interface CategoryRecipe {
  idPrefix: string;
  category: InvoiceThemeCategory;
  colorTag: InvoiceColorGroup;
  names: { name: string; desc: string }[];
  palettes: PaletteSwatch[];
  blueprintOrder: number[];
  defaultGst?: boolean;
  defaultHeading?: string;
}

const RECIPES: CategoryRecipe[] = [
  // 1. Classic Blue – 15 Themes (Theme #1 = Brew & Brunch Classic Blue)
  {
    idPrefix: 'kyg-blue',
    category: 'Classic Blue',
    colorTag: 'Blue',
    names: [
      {
        name: 'Brew & Brunch Classic Blue',
        desc: 'Signature cobalt-and-white split layout inspired by crisp artisan cafe & gift receipts.'
      },
      {
        name: 'Sapphire Executive Banner',
        desc: 'Full-width royal blue header with top summary cards and solid table header.'
      },
      {
        name: 'Cobalt Rail Sidebar',
        desc: 'Vertical deep-blue brand rail paired with airy monochrome line items.'
      },
      {
        name: 'Azure Heritage Crest',
        desc: 'Centered serif crest in porcelain blue with double-rule framing.'
      },
      {
        name: 'Cerulean Card Studio',
        desc: 'Ocean gradient masthead with floating rounded line-item cards.'
      },
      {
        name: 'Pacific GST Ledger',
        desc: 'Structured blue grid ledger built for Indian GST & HSN billing clarity.'
      },
      {
        name: 'Nordic Ice Minimal',
        desc: 'Ultra-clean cool-blue hairline table with right-aligned brand badge.'
      },
      {
        name: 'Marine Corner Ribbon',
        desc: 'Diagonal navy corner accent ribbon paired with alternating row stripes.'
      },
      {
        name: 'Oxford Double-Rule',
        desc: 'Editorial serif typography accented with classic Oxford blue rule lines.'
      },
      {
        name: 'Blueprint Mono Receipt',
        desc: 'Technical monospace receipt layout with dashed dividers and subtle grid.'
      },
      {
        name: 'Atlantic Wide Landscape',
        desc: 'A4 Landscape widescreen layout ideal for detailed multi-item custom orders.'
      },
      {
        name: 'Harbor Framed Statement',
        desc: 'Crisp outer steel-blue border around structured two-column party cards.'
      },
      {
        name: 'Skyline Centered Clean',
        desc: 'Centered header crest above a calm sky-tinted customer summary bar.'
      },
      {
        name: 'Indigo Sidebar Tax Pro',
        desc: 'Deep blue left column for quick seller/UPI scan alongside bold itemized lines.'
      },
      {
        name: 'Royal Horizon Grand',
        desc: 'High-contrast cerulean gradient banner with executive KPI bar & signature block.'
      }
    ],
    palettes: [
      {
        primary: '#1D4ED8',
        secondary: '#0EA5E9',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#EFF6FF',
        headerText: '#1E3A8A',
        tableHeader: '#1D4ED8',
        tableHeaderText: '#FFFFFF',
        border: '#BFDBFE',
        footer: '#EFF6FF',
        footerText: '#1E40AF',
        accentTint: '#F0F9FF'
      },
      {
        primary: '#1E40AF',
        secondary: '#3B82F6',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#0F172A',
        headerText: '#FFFFFF',
        tableHeader: '#1E40AF',
        tableHeaderText: '#FFFFFF',
        border: '#CBD5E1',
        footer: '#0F172A',
        footerText: '#E2E8F0',
        accentTint: '#EFF6FF'
      },
      {
        primary: '#0284C7',
        secondary: '#38BDF8',
        background: '#FFFFFF',
        text: '#0C4A6E',
        header: '#0369A1',
        headerText: '#FFFFFF',
        tableHeader: '#0284C7',
        tableHeaderText: '#FFFFFF',
        border: '#BAE6FD',
        footer: '#F0F9FF',
        footerText: '#0369A1',
        accentTint: '#E0F2FE'
      },
      {
        primary: '#2563EB',
        secondary: '#60A5FA',
        background: '#FFFFFF',
        text: '#1E293B',
        header: '#FFFFFF',
        headerText: '#1D4ED8',
        tableHeader: '#1E293B',
        tableHeaderText: '#FFFFFF',
        border: '#93C5FD',
        footer: '#F8FAFC',
        footerText: '#334155',
        accentTint: '#EFF6FF'
      },
      {
        primary: '#1D4ED8',
        secondary: '#06B6D4',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#1D4ED8',
        headerText: '#FFFFFF',
        tableHeader: '#0F172A',
        tableHeaderText: '#FFFFFF',
        border: '#CBD5E1',
        footer: '#F1F5F9',
        footerText: '#1E293B',
        accentTint: '#ECFEFF'
      }
    ],
    blueprintOrder: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
  },

  // 2. Premium Black & Gold – 10 Themes
  {
    idPrefix: 'kyg-gold',
    category: 'Premium Black & Gold',
    colorTag: 'Black & Gold',
    names: [
      { name: 'Obsidian & 24K Gold Banner', desc: 'Matte black header with burnished gold rules and executive presence.' },
      { name: 'Gilded Atelier Crest', desc: 'Centered luxury serif crest framed in warm champagne gold.' },
      { name: 'Noir Sidebar Gold', desc: 'Full-height obsidian sidebar with gold foil typography accents.' },
      { name: 'Sovereign Split Matte', desc: 'Split monochrome header accented by crisp brass highlights.' },
      { name: 'Aurum Framed Statement', desc: 'Double-line gold border framing rich dark slate tables.' },
      { name: 'Velvet Onyx Card Rows', desc: 'Floating card-style rows under a black-to-bronze gradient banner.' },
      { name: 'Royal Mint Bullion Ledger', desc: 'High-precision bordered ledger with gold header bars.' },
      { name: 'Midnight Ribbon Gold', desc: 'Corner metallic ribbon accent with crisp ivory contrast.' },
      { name: 'Imperial Landscape Bill', desc: 'Wide A4 landscape obsidian executive summary format.' },
      { name: 'Champagne Noir Minimal', desc: 'Clean airy white body anchored by solid charcoal & gold bands.' }
    ],
    palettes: [
      {
        primary: '#B45309',
        secondary: '#F59E0B',
        background: '#FFFFFF',
        text: '#111827',
        header: '#111827',
        headerText: '#FDE68A',
        tableHeader: '#1F2937',
        tableHeaderText: '#FCD34D',
        border: '#E5C158',
        footer: '#111827',
        footerText: '#FDE68A',
        accentTint: '#FFFBEB'
      },
      {
        primary: '#CA8A04',
        secondary: '#18181B',
        background: '#FFFDF7',
        text: '#18181B',
        header: '#18181B',
        headerText: '#FFFFFF',
        tableHeader: '#CA8A04',
        tableHeaderText: '#18181B',
        border: '#D4AF37',
        footer: '#FEF9C3',
        footerText: '#713F12',
        accentTint: '#FEFCE8'
      },
      {
        primary: '#A16207',
        secondary: '#EAB308',
        background: '#FFFFFF',
        text: '#09090B',
        header: '#27272A',
        headerText: '#FACC15',
        tableHeader: '#09090B',
        tableHeaderText: '#FDE047',
        border: '#FDE047',
        footer: '#18181B',
        footerText: '#FEF08A',
        accentTint: '#FEF9C3'
      }
    ],
    blueprintOrder: [1, 3, 2, 0, 8, 4, 5, 7, 10, 12]
  },

  // 3. Modern Minimal – 10 Themes
  {
    idPrefix: 'kyg-minimal',
    category: 'Modern Minimal',
    colorTag: 'Neutral',
    names: [
      { name: 'Zurich Swiss Grid', desc: 'Precision Swiss layout with clean horizontal rules and zero visual noise.' },
      { name: 'Pure Paper Ink-Saver', desc: 'Ultra-light white & slate print-ready design for fast everyday dispatch.' },
      { name: 'Mono Studio Typographic', desc: 'Large modern display header with balanced tabular item spacing.' },
      { name: 'Graphite Hairline', desc: 'Thin charcoal hairlines with subtle alternating row washes.' },
      { name: 'Cloud Soft Cardless', desc: 'Airy open layout placing focus squarely on product names & totals.' },
      { name: 'Architectural Concrete', desc: 'Cool neutral sidebar rail with crisp monospaced order codes.' },
      { name: 'Atelier Nordic Light', desc: 'Left-aligned logo and subtle neutral border boxes.' },
      { name: 'Clean Slate Centered', desc: 'Centered header title with ultra-tidy payment footer strip.' },
      { name: 'Editorial Sans Landscape', desc: 'Horizontal landscape minimal statement for agency & gift orders.' },
      { name: 'Dot-Grid Minimalist', desc: 'Light surface grid texture with razor-sharp black typography.' }
    ],
    palettes: [
      {
        primary: '#0F172A',
        secondary: '#64748B',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#FFFFFF',
        headerText: '#0F172A',
        tableHeader: '#F1F5F9',
        tableHeaderText: '#0F172A',
        border: '#E2E8F0',
        footer: '#F8FAFC',
        footerText: '#475569',
        accentTint: '#F8FAFC'
      },
      {
        primary: '#334155',
        secondary: '#94A3B8',
        background: '#FFFFFF',
        text: '#1E293B',
        header: '#F8FAFC',
        headerText: '#0F172A',
        tableHeader: '#1E293B',
        tableHeaderText: '#FFFFFF',
        border: '#CBD5E1',
        footer: '#FFFFFF',
        footerText: '#64748B',
        accentTint: '#F1F5F9'
      },
      {
        primary: '#18181B',
        secondary: '#71717A',
        background: '#FFFFFF',
        text: '#18181B',
        header: '#FAFAFA',
        headerText: '#18181B',
        tableHeader: '#27272A',
        tableHeaderText: '#FAFAFA',
        border: '#E4E4E7',
        footer: '#FAFAFA',
        footerText: '#52525B',
        accentTint: '#F4F4F5'
      }
    ],
    blueprintOrder: [6, 0, 12, 9, 2, 11, 3, 5, 10, 4]
  },

  // 4. Corporate Business – 10 Themes
  {
    idPrefix: 'kyg-corp',
    category: 'Corporate Business',
    colorTag: 'Blue',
    names: [
      { name: 'Fortune Navy Enterprise', desc: 'Deep navy corporate banner with executive KPI boxes and bank panel.' },
      { name: 'Steel Slate Commercial', desc: 'Authoritative corporate statement built for bulk B2B & office gifting.' },
      { name: 'Global Procurement Ledger', desc: 'Structured boxed party grids with clear payment & terms blocks.' },
      { name: 'Apex Consulting Split', desc: 'Clean split masthead with steel-blue table headers & signature stamp.' },
      { name: 'Boardroom Double-Rule', desc: 'Formal commercial invoice with serif accents and rigid borders.' },
      { name: 'Capital Rail Executive', desc: 'Dark slate left sidebar holding seller credentials & UPI details.' },
      { name: 'Enterprise Tax Summary', desc: 'Detailed corporate tax rows with automatic GSTIN display.' },
      { name: 'Directorate Framed', desc: 'Full-perimeter framed border with prominent Invoice Number crest.' },
      { name: 'Summit Wide Landscape', desc: 'Widescreen landscape commercial invoice for multi-line POs.' },
      { name: 'Meridian Business Standard', desc: 'Balanced corporate slate-and-blue format trusted across industries.' }
    ],
    palettes: [
      {
        primary: '#0F172A',
        secondary: '#2563EB',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#0F172A',
        headerText: '#FFFFFF',
        tableHeader: '#1E293B',
        tableHeaderText: '#FFFFFF',
        border: '#CBD5E1',
        footer: '#0F172A',
        footerText: '#CBD5E1',
        accentTint: '#F1F5F9'
      },
      {
        primary: '#1E3A8A',
        secondary: '#475569',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#F8FAFC',
        headerText: '#1E3A8A',
        tableHeader: '#1E3A8A',
        tableHeaderText: '#FFFFFF',
        border: '#94A3B8',
        footer: '#F1F5F9',
        footerText: '#334155',
        accentTint: '#EFF6FF'
      },
      {
        primary: '#334155',
        secondary: '#0284C7',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#1E293B',
        headerText: '#F8FAFC',
        tableHeader: '#0369A1',
        tableHeaderText: '#FFFFFF',
        border: '#CBD5E1',
        footer: '#F8FAFC',
        footerText: '#1E293B',
        accentTint: '#E0F2FE'
      }
    ],
    blueprintOrder: [1, 11, 5, 0, 8, 2, 13, 7, 10, 14]
  },

  // 5. Royal Purple – 10 Themes
  {
    idPrefix: 'kyg-purple',
    category: 'Royal Purple',
    colorTag: 'Purple',
    names: [
      { name: 'Amethyst Royal Banner', desc: 'Rich violet solid header with soft lavender customer & payment cards.' },
      { name: 'Imperial Plum Crest', desc: 'Centered luxury crest with plum typography and delicate borders.' },
      { name: 'Violet Studio Sidebar', desc: 'Full purple sidebar rail paired with sleek floating line items.' },
      { name: 'Orchid Gradient Modern', desc: 'Purple-to-fuchsia gradient masthead designed for boutique gift brands.' },
      { name: 'Velvet Iris Split', desc: 'Clean white sheet accented with royal purple rules and badges.' },
      { name: 'Lavender Minimal Clean', desc: 'Subtle lilac surface wash with crisp hairline tables.' },
      { name: 'Majestic Ribbon Violet', desc: 'Corner violet ribbon accent paired with striped pricing table.' },
      { name: 'Crown Framed Ledger', desc: 'Boxed purple grid layout with full tax and bank details.' },
      { name: 'Wisteria Editorial Serif', desc: 'Cormorant serif elegance tinted in deep aubergine.' },
      { name: 'Ultraviolet Wide Sheet', desc: 'Landscape executive statement in vibrant indigo-violet.' }
    ],
    palettes: [
      {
        primary: '#7C3AED',
        secondary: '#A855F7',
        background: '#FFFFFF',
        text: '#1E1B4B',
        header: '#5B21B6',
        headerText: '#FFFFFF',
        tableHeader: '#6D28D9',
        tableHeaderText: '#FFFFFF',
        border: '#DDD6FE',
        footer: '#F5F3FF',
        footerText: '#5B21B6',
        accentTint: '#F5F3FF'
      },
      {
        primary: '#6D28D9',
        secondary: '#EC4899',
        background: '#FFFFFF',
        text: '#1E1B4B',
        header: '#F5F3FF',
        headerText: '#4C1D95',
        tableHeader: '#4C1D95',
        tableHeaderText: '#FFFFFF',
        border: '#C4B5FD',
        footer: '#4C1D95',
        footerText: '#EDE9FE',
        accentTint: '#FAF5FF'
      },
      {
        primary: '#9333EA',
        secondary: '#6366F1',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#7E22CE',
        headerText: '#FFFFFF',
        tableHeader: '#3B0764',
        tableHeaderText: '#FFFFFF',
        border: '#E9D5FF',
        footer: '#FAF5FF',
        footerText: '#6B21A8',
        accentTint: '#F3E8FF'
      }
    ],
    blueprintOrder: [1, 3, 2, 4, 0, 6, 7, 5, 8, 10]
  },

  // 6. Green & White – 10 Themes
  {
    idPrefix: 'kyg-green',
    category: 'Green & White',
    colorTag: 'Green',
    names: [
      { name: 'Emerald Fresh Clean', desc: 'Crisp white surface with emerald green split header and striped rows.' },
      { name: 'Botanical Forest Banner', desc: 'Deep pine banner contrasted with bright mint summary badges.' },
      { name: 'Sage Minimal Atelier', desc: 'Calm sage green hairlines ideal for eco-friendly custom gifts.' },
      { name: 'Mint Sidebar Studio', desc: 'Emerald left rail carrying contact details beside crisp item tables.' },
      { name: 'Jade Corporate Ledger', desc: 'Boxed green commercial layout with structured GST breakdowns.' },
      { name: 'Meadow Card Statement', desc: 'Floating white item cards on soft mint-tinted background.' },
      { name: 'Olive Crest Editorial', desc: 'Centered organic serif header with double olive borders.' },
      { name: 'Verdant Ribbon Express', desc: 'Corner emerald ribbon tag with compact dispatch summary.' },
      { name: 'Teal Canopy Landscape', desc: 'Wide landscape emerald & teal sheet for bulk gift invoicing.' },
      { name: 'Pure Leaf Receipt', desc: 'Lightweight green-and-white clean print layout for high daily volume.' }
    ],
    palettes: [
      {
        primary: '#059669',
        secondary: '#10B981',
        background: '#FFFFFF',
        text: '#064E3B',
        header: '#ECFDF5',
        headerText: '#065F46',
        tableHeader: '#059669',
        tableHeaderText: '#FFFFFF',
        border: '#A7F3D0',
        footer: '#ECFDF5',
        footerText: '#065F46',
        accentTint: '#ECFDF5'
      },
      {
        primary: '#047857',
        secondary: '#34D399',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#064E3B',
        headerText: '#FFFFFF',
        tableHeader: '#047857',
        tableHeaderText: '#FFFFFF',
        border: '#6EE7B7',
        footer: '#064E3B',
        footerText: '#D1FAE5',
        accentTint: '#D1FAE5'
      },
      {
        primary: '#15803D',
        secondary: '#0D9488',
        background: '#FFFFFF',
        text: '#14532D',
        header: '#F0FDF4',
        headerText: '#166534',
        tableHeader: '#166534',
        tableHeaderText: '#FFFFFF',
        border: '#BBF7D0',
        footer: '#F0FDF4',
        footerText: '#15803D',
        accentTint: '#F0FDF4'
      }
    ],
    blueprintOrder: [0, 1, 6, 2, 5, 4, 3, 7, 10, 9]
  },

  // 7. Red & White – 10 Themes
  {
    idPrefix: 'kyg-red',
    category: 'Red & White',
    colorTag: 'Red',
    names: [
      { name: 'Klassy Crimson Signature', desc: 'Bold gift-box red & white header paired with deep navy contrast.' },
      { name: 'Ruby Executive Banner', desc: 'Striking crimson top banner with crisp white typography and badges.' },
      { name: 'Scarlet Ribbon Gift', desc: 'Festive diagonal red corner ribbon ideal for gift orders & hampers.' },
      { name: 'Carmine Split Modern', desc: 'Clean white layout with sharp vermilion table headers & totals box.' },
      { name: 'Cherry Sidebar Rail', desc: 'Vibrant red left rail paired with uncluttered item pricing.' },
      { name: 'Rosewood Editorial', desc: 'Warm ruby serif design framed with double border rules.' },
      { name: 'Coral Card Grid', desc: 'Modern rounded cards highlighted in bold crimson and rose tints.' },
      { name: 'Garnet GST Formal', desc: 'High-clarity bordered tax invoice in red and charcoal ink.' },
      { name: 'Cardinal Minimal Clean', desc: 'Minimal white sheet with subtle crimson rules and crisp totals.' },
      { name: 'Maroon Wide Ledger', desc: 'Landscape deep-maroon corporate invoice for volume orders.' }
    ],
    palettes: [
      {
        primary: '#DC2626',
        secondary: '#0F172A',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#FEF2F2',
        headerText: '#991B1B',
        tableHeader: '#DC2626',
        tableHeaderText: '#FFFFFF',
        border: '#FECACA',
        footer: '#FEF2F2',
        footerText: '#991B1B',
        accentTint: '#FEF2F2'
      },
      {
        primary: '#B91C1C',
        secondary: '#F43F5E',
        background: '#FFFFFF',
        text: '#1F2937',
        header: '#991B1B',
        headerText: '#FFFFFF',
        tableHeader: '#111827',
        tableHeaderText: '#FFFFFF',
        border: '#FCA5A5',
        footer: '#7F1D1D',
        footerText: '#FEE2E2',
        accentTint: '#FFF1F2'
      },
      {
        primary: '#E11D48',
        secondary: '#FB7185',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#BE123C',
        headerText: '#FFFFFF',
        tableHeader: '#BE123C',
        tableHeaderText: '#FFFFFF',
        border: '#FECDD3',
        footer: '#FFF1F2',
        footerText: '#9F1239',
        accentTint: '#FFF1F2'
      }
    ],
    blueprintOrder: [0, 1, 7, 11, 2, 8, 4, 5, 6, 10]
  },

  // 8. Gradient Modern – 10 Themes
  {
    idPrefix: 'kyg-grad',
    category: 'Gradient Modern',
    colorTag: 'Gradient',
    names: [
      { name: 'Indigo-to-Cyan Aurora', desc: 'Vibrant indigo-cyan gradient banner with modern rounded item cards.' },
      { name: 'Sunset Amber-Coral', desc: 'Warm sunset gradient header built for standout custom gift invoices.' },
      { name: 'Electric Berry Prism', desc: 'Purple-to-pink studio gradient with crisp white typographic hierarchy.' },
      { name: 'Oceanic Teal Wave', desc: 'Cool sapphire-to-teal gradient top bar with clean tabular layout.' },
      { name: 'Cosmic Midnight Glow', desc: 'Deep navy-to-violet gradient paired with corner soft glow.' },
      { name: 'Emerald Lagoon Horizon', desc: 'Fresh forest-to-aqua gradient header with boxed customer cards.' },
      { name: 'Solar Flare Split', desc: 'Dual-tone warm gradient strip under a crisp minimalist header.' },
      { name: 'Neon Indigo Sidebar', desc: 'Rich gradient left brand sidebar with bright accent badges.' },
      { name: 'Prism Wide Landscape', desc: 'Landscape modern gradient executive invoice with KPI chips.' },
      { name: 'Velvet Rose Spectrum', desc: 'Soft rose-to-indigo boutique gradient for luxury gifting.' }
    ],
    palettes: [
      {
        primary: '#4F46E5',
        secondary: '#06B6D4',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#4338CA',
        headerText: '#FFFFFF',
        tableHeader: '#312E81',
        tableHeaderText: '#FFFFFF',
        border: '#C7D2FE',
        footer: '#EEF2FF',
        footerText: '#3730A3',
        accentTint: '#EEF2FF'
      },
      {
        primary: '#EA580C',
        secondary: '#EC4899',
        background: '#FFFFFF',
        text: '#1E293B',
        header: '#C2410C',
        headerText: '#FFFFFF',
        tableHeader: '#9A3412',
        tableHeaderText: '#FFFFFF',
        border: '#FED7AA',
        footer: '#FFF7ED',
        footerText: '#9A3412',
        accentTint: '#FFF7ED'
      },
      {
        primary: '#9333EA',
        secondary: '#3B82F6',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#7E22CE',
        headerText: '#FFFFFF',
        tableHeader: '#4C1D95',
        tableHeaderText: '#FFFFFF',
        border: '#DDD6FE',
        footer: '#F5F3FF',
        footerText: '#5B21B6',
        accentTint: '#FAF5FF'
      },
      {
        primary: '#0284C7',
        secondary: '#10B981',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#0369A1',
        headerText: '#FFFFFF',
        tableHeader: '#0F766E',
        tableHeaderText: '#FFFFFF',
        border: '#BAE6FD',
        footer: '#F0FDFA',
        footerText: '#115E59',
        accentTint: '#ECFEFF'
      }
    ],
    blueprintOrder: [4, 14, 1, 7, 12, 0, 2, 13, 10, 3]
  },

  // 9. Luxury Premium – 10 Themes
  {
    idPrefix: 'kyg-lux',
    category: 'Luxury Premium',
    colorTag: 'Ivory & Bronze',
    names: [
      { name: 'Ivory & Bronze Maison', desc: 'Warm ivory paper canvas with burnished bronze editorial serifs.' },
      { name: 'Savile Row Bespoke', desc: 'Tailored espresso-and-cream crest with double-rule framing.' },
      { name: 'champagne Pearl Atelier', desc: 'Centered pearl & warm taupe layout for keepsake wedding gifts.' },
      { name: 'Mahogany Grand Estate', desc: 'Deep mahogany header band balanced against soft parchment tints.' },
      { name: 'Rose Gold Boutique', desc: 'Delicate rose-copper accents on crisp cotton white stock.' },
      { name: 'Venetian Crest Folio', desc: 'High-contrast serif display headings with framed buyer cards.' },
      { name: 'Sienna & Cream Rail', desc: 'Warm bronze sidebar carrying owner & signature seal details.' },
      { name: 'Heritage Monogram', desc: 'Timeless double-bordered statement crafted for premium hampers.' },
      { name: 'Imperial Silk Landscape', desc: 'Wide landscape luxury folio in charcoal, ivory & gold.' },
      { name: 'Vellum Signature Gold', desc: 'Soft cream vellum aesthetic with elevated totals summary box.' }
    ],
    palettes: [
      {
        primary: '#92400E',
        secondary: '#D97706',
        background: '#FFFDF9',
        text: '#292524',
        header: '#FEF3C7',
        headerText: '#78350F',
        tableHeader: '#451A03',
        tableHeaderText: '#FEF3C7',
        border: '#E7D3B0',
        footer: '#FAF5EB',
        footerText: '#78350F',
        accentTint: '#FFFBEB'
      },
      {
        primary: '#7C2D12',
        secondary: '#B45309',
        background: '#FFFFFF',
        text: '#1C1917',
        header: '#292524',
        headerText: '#FDE68A',
        tableHeader: '#7C2D12',
        tableHeaderText: '#FFFFFF',
        border: '#D6D3D1',
        footer: '#292524',
        footerText: '#F5F5F4',
        accentTint: '#FAF7F5'
      },
      {
        primary: '#9D174D',
        secondary: '#D4A373',
        background: '#FFFBFB',
        text: '#1F2937',
        header: '#FDF2F8',
        headerText: '#831843',
        tableHeader: '#831843',
        tableHeaderText: '#FFF1F2',
        border: '#FBCFE8',
        footer: '#FDF2F8',
        footerText: '#9D174D',
        accentTint: '#FDF2F8'
      }
    ],
    blueprintOrder: [3, 8, 11, 1, 0, 12, 2, 7, 10, 14]
  },

  // 10. GST Business Invoice – 10 Themes
  {
    idPrefix: 'kyg-gst',
    category: 'GST Business Invoice',
    colorTag: 'Blue',
    defaultGst: true,
    defaultHeading: 'TAX INVOICE (GST)',
    names: [
      { name: 'B2B GST Master Grid', desc: 'Complete Indian Tax Invoice with GSTIN, CGST/SGST split & bank box.' },
      { name: 'Bharat Trade Formal', desc: 'Classic bordered GST statement accepted across all accounting suites.' },
      { name: 'Teal GST Compliance', desc: 'Deep teal tax ledger with crystal-clear taxable value & GST rows.' },
      { name: 'Corporate Tax Executive', desc: 'Dark slate header above full CGST/SGST itemized columns.' },
      { name: 'Compact Tally Style', desc: 'Monospaced compact GST grid inspired by classic accounting printouts.' },
      { name: 'Royal Blue Tax Pro', desc: 'Sapphire blue tax header with split Seller/Buyer GSTIN cards.' },
      { name: 'Sidebar GST Dispatch', desc: 'Left-rail GST & UPI panel paired with itemized tax breakdown.' },
      { name: 'Wide Landscape Tax Sheet', desc: 'Horizontal A4 landscape layout giving extra room for tax columns.' },
      { name: 'Audit Ready Minimal Tax', desc: 'Clean high-contrast black-and-white GST invoice for rapid printing.' },
      { name: 'Wholesale Hub GST Bill', desc: 'Heavy-duty bordered commercial GST bill with authorized stamp zone.' }
    ],
    palettes: [
      {
        primary: '#0369A1',
        secondary: '#0F172A',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#F0F9FF',
        headerText: '#0C4A6E',
        tableHeader: '#0369A1',
        tableHeaderText: '#FFFFFF',
        border: '#94A3B8',
        footer: '#F8FAFC',
        footerText: '#334155',
        accentTint: '#F0F9FF'
      },
      {
        primary: '#1E293B',
        secondary: '#0284C7',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#0F172A',
        headerText: '#FFFFFF',
        tableHeader: '#1E293B',
        tableHeaderText: '#FFFFFF',
        border: '#64748B',
        footer: '#F1F5F9',
        footerText: '#1E293B',
        accentTint: '#F8FAFC'
      },
      {
        primary: '#0F766E',
        secondary: '#14B8A6',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#F0FDFA',
        headerText: '#115E59',
        tableHeader: '#0F766E',
        tableHeaderText: '#FFFFFF',
        border: '#99F6E4',
        footer: '#F0FDFA',
        footerText: '#134E4A',
        accentTint: '#CCFBF1'
      }
    ],
    blueprintOrder: [5, 11, 13, 1, 9, 0, 2, 10, 6, 8]
  },

  // 11. Creative Invoice – 10 Themes
  {
    idPrefix: 'kyg-creative',
    category: 'Creative Invoice',
    colorTag: 'Gradient',
    names: [
      { name: 'Pop Studio Pink & Navy', desc: 'Playful hot-pink & navy split layout built for custom gift makers.' },
      { name: 'Tangerine Maker Card', desc: 'Energetic tangerine gradient with card-style itemized rows.' },
      { name: 'Electric Teal Asymmetric', desc: 'Bold left rail with energetic turquoise accent highlights.' },
      { name: 'Confetti Ribbon Print', desc: 'Corner ribbon header paired with rounded customer & UPI blocks.' },
      { name: 'Cyan Grid Studio', desc: 'Subtle drafting grid background with bold geometric headings.' },
      { name: 'Magenta Boutique Foil', desc: 'Vivid berry header contrasted with crisp charcoal pricing tables.' },
      { name: 'Mono Craft Zine', desc: 'Indie monospace print-shop vibe with dashed borders & stamps.' },
      { name: 'Cobalt Pop Cards', desc: 'Vibrant royal-and-amber card grid for custom merchandise.' },
      { name: 'Sunset Craft Wide', desc: 'Landscape creative showcase sheet with oversized totals badge.' },
      { name: 'Artisan Stamp Crest', desc: 'Centered playful atelier crest with vivid accent footer strip.' }
    ],
    palettes: [
      {
        primary: '#DB2777',
        secondary: '#0B1739',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#0B1739',
        headerText: '#FFFFFF',
        tableHeader: '#DB2777',
        tableHeaderText: '#FFFFFF',
        border: '#FBCFE8',
        footer: '#FDF2F8',
        footerText: '#9D174D',
        accentTint: '#FDF2F8'
      },
      {
        primary: '#F97316',
        secondary: '#0EA5E9',
        background: '#FFFFFF',
        text: '#1E293B',
        header: '#EA580C',
        headerText: '#FFFFFF',
        tableHeader: '#0F172A',
        tableHeaderText: '#FFFFFF',
        border: '#FED7AA',
        footer: '#FFF7ED',
        footerText: '#9A3412',
        accentTint: '#FFF7ED'
      },
      {
        primary: '#0891B2',
        secondary: '#EC4899',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#0E7490',
        headerText: '#FFFFFF',
        tableHeader: '#164E63',
        tableHeaderText: '#FFFFFF',
        border: '#A5F3FC',
        footer: '#ECFEFF',
        footerText: '#155E75',
        accentTint: '#ECFEFF'
      }
    ],
    blueprintOrder: [7, 4, 2, 14, 9, 1, 6, 0, 10, 3]
  },

  // 12. Simple Professional – 10 Themes
  {
    idPrefix: 'kyg-simple',
    category: 'Simple Professional',
    colorTag: 'Neutral',
    names: [
      { name: 'Everyday Classic Retail', desc: 'Dependable blue-slate header that looks great on every home printer.' },
      { name: 'Clean Ledger Standard', desc: 'Balanced bordered boxes with clear customer, qty & total alignment.' },
      { name: 'Compact Express Bill', desc: 'Space-efficient design minimizing page count for fast packing.' },
      { name: 'Office Indigo Neat', desc: 'Subtle top accent bar paired with clean alternating table rows.' },
      { name: 'Plain & Crisp Universal', desc: 'High legibility neutral ink format suitable for any product line.' },
      { name: 'Clearview Split Box', desc: 'Side-by-side Seller and Buyer boxes with generous whitespace.' },
      { name: 'Direct Merchant Slip', desc: 'Straightforward dispatch invoice with bold Order ID & Payment badge.' },
      { name: 'Desk Studio Formal', desc: 'Crisp serif title above an ultra-clean sans-serif item table.' },
      { name: 'Wide Counter Sheet', desc: 'Clean landscape layout for retail counter billing and gifting.' },
      { name: 'Smart Merchant Default', desc: 'Polished everyday invoice balancing speed, clarity & branding.' }
    ],
    palettes: [
      {
        primary: '#2563EB',
        secondary: '#475569',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#F8FAFC',
        headerText: '#0F172A',
        tableHeader: '#1E293B',
        tableHeaderText: '#FFFFFF',
        border: '#CBD5E1',
        footer: '#F8FAFC',
        footerText: '#475569',
        accentTint: '#F1F5F9'
      },
      {
        primary: '#475569',
        secondary: '#64748B',
        background: '#FFFFFF',
        text: '#1E293B',
        header: '#FFFFFF',
        headerText: '#0F172A',
        tableHeader: '#334155',
        tableHeaderText: '#FFFFFF',
        border: '#CBD5E1',
        footer: '#F1F5F9',
        footerText: '#334155',
        accentTint: '#F8FAFC'
      },
      {
        primary: '#0F766E',
        secondary: '#334155',
        background: '#FFFFFF',
        text: '#0F172A',
        header: '#F8FAFC',
        headerText: '#0F172A',
        tableHeader: '#0F766E',
        tableHeaderText: '#FFFFFF',
        border: '#CBD5E1',
        footer: '#F8FAFC',
        footerText: '#334155',
        accentTint: '#F0FDFA'
      }
    ],
    blueprintOrder: [0, 11, 9, 12, 6, 5, 1, 8, 10, 7]
  }
];

function buildThemes(): InvoiceThemeConfig[] {
  const list: InvoiceThemeConfig[] = [];
  let globalOrder = 1;

  RECIPES.forEach((recipe) => {
    recipe.names.forEach((meta, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const id = `${recipe.idPrefix}-${num}`;
      const bp = BLUEPRINTS[recipe.blueprintOrder[idx % recipe.blueprintOrder.length]];
      const swatch = recipe.palettes[idx % recipe.palettes.length];

      // Make kyg-blue-01 ("Brew & Brunch Classic Blue") high popularity & clean flagship defaults
      const isFlagship = id === 'kyg-blue-01';

      const popularityScore = isFlagship
        ? 1000
        : Math.max(100, 960 - globalOrder * 6 + ((idx % 3) * 17));

      const config: InvoiceThemeConfig = {
        id,
        name: meta.name,
        category: recipe.category,
        colorTag: recipe.colorTag,
        styleTag: bp.styleTag,
        description: meta.desc,
        isCustom: false,
        popularityScore,
        createdOrder: globalOrder,

        primaryColor: swatch.primary,
        secondaryColor: swatch.secondary,
        backgroundColor: swatch.background,
        textColor: swatch.text,
        headerColor: swatch.header,
        headerTextColor: swatch.headerText,
        tableHeaderColor: swatch.tableHeader,
        tableHeaderTextColor: swatch.tableHeaderText,
        borderColor: swatch.border,
        footerColor: swatch.footer,
        footerTextColor: swatch.footerText,
        accentTint: swatch.accentTint,

        fontFamily: bp.fontFamily,
        fontSize: bp.fontSize,
        headingSize: bp.headingSize,
        textWeight: bp.textWeight,
        textAlignment: bp.textAlignment,

        headerStyle: bp.headerStyle,
        bodyArchitecture: bp.bodyArchitecture,
        headerPosition: bp.headerPosition,
        logoPosition: bp.logoPosition,
        titlePosition: bp.titlePosition,
        customerPosition: bp.customerPosition,
        tableLayout: bp.tableLayout,
        paymentLayout: bp.paymentLayout,
        footerLayout: bp.footerLayout,
        signaturePosition: bp.signaturePosition,
        borderRadius: bp.borderRadius,
        borderStyle: bp.borderStyle,
        surfacePattern: bp.surfacePattern,
        orientation: bp.orientation || 'portrait',

        showTaxGst: recipe.defaultGst ?? bp.showTaxGst ?? true,
        showBankDetails: bp.showBankDetails ?? true,
        showUpiDetails: bp.showUpiDetails ?? true,
        showSocialIcons: bp.showSocialIcons ?? true,
        showTerms: bp.showTerms ?? true,
        invoiceHeadingText: recipe.defaultHeading || bp.headingText || 'INVOICE'
      };

      list.push(config);
      globalOrder += 1;
    });
  });

  return list;
}

export const BUILT_IN_INVOICE_THEMES: InvoiceThemeConfig[] = buildThemes();

export const DEFAULT_INVOICE_THEME: InvoiceThemeConfig =
  BUILT_IN_INVOICE_THEMES.find((t) => t.id === 'kyg-blue-01') || BUILT_IN_INVOICE_THEMES[0];

export function getBuiltInThemeById(id?: string): InvoiceThemeConfig | undefined {
  if (!id) return undefined;
  const direct = BUILT_IN_INVOICE_THEMES.find((t) => t.id === id);
  if (direct) return direct;
  if (/^kp-/i.test(id)) {
    const migrated = id.replace(/^kp-/i, 'kyg-');
    return BUILT_IN_INVOICE_THEMES.find((t) => t.id === migrated);
  }
  return undefined;
}

/**
 * Strictly sanitizes an InvoiceThemeConfig object so it adheres 100%
 * to Firestore security rules (`isValidInvoiceThemeConfig` / `hasOnly([...])`)
 * with zero extra/ghost properties and zero undefined values.
 */
export function sanitizeInvoiceThemeConfig(
  theme: Partial<InvoiceThemeConfig> & { id: string; name: string },
  options?: { includeTimestamps?: false }
): InvoiceThemeConfig {
  const base = DEFAULT_INVOICE_THEME;
  const cleanStr = (val: unknown, fallback: string, maxLen: number): string => {
    const s = typeof val === 'string' && val.trim() ? val.trim() : fallback;
    return s.slice(0, maxLen);
  };

  const out: InvoiceThemeConfig = {
    id: cleanStr(theme.id, base.id, 80).replace(/[^a-zA-Z0-9_-]/g, '-'),
    name: cleanStr(theme.name, base.name, 120),
    category: cleanStr(theme.category, base.category, 60) as InvoiceThemeCategory,
    colorTag: cleanStr(theme.colorTag, base.colorTag, 40) as InvoiceColorGroup,
    styleTag: cleanStr(theme.styleTag, base.styleTag, 40) as InvoiceThemeStyleTag,
    description: cleanStr(theme.description, base.description, 300),
    isCustom: Boolean(theme.isCustom),
    ...(theme.baseThemeId
      ? { baseThemeId: cleanStr(theme.baseThemeId, base.id, 80) }
      : {}),
    popularityScore: Math.max(
      0,
      Math.min(10000, Number.isFinite(Number(theme.popularityScore)) ? Number(theme.popularityScore) : 100)
    ),
    createdOrder: Math.max(
      0,
      Math.min(
        100000,
        Math.round(Number.isFinite(Number(theme.createdOrder)) ? Number(theme.createdOrder) : 1)
      )
    ),

    primaryColor: cleanStr(theme.primaryColor, base.primaryColor, 30),
    secondaryColor: cleanStr(theme.secondaryColor, base.secondaryColor, 30),
    backgroundColor: cleanStr(theme.backgroundColor, base.backgroundColor, 30),
    textColor: cleanStr(theme.textColor, base.textColor, 30),
    headerColor: cleanStr(theme.headerColor, base.headerColor, 30),
    headerTextColor: cleanStr(theme.headerTextColor, base.headerTextColor, 30),
    tableHeaderColor: cleanStr(theme.tableHeaderColor, base.tableHeaderColor, 30),
    tableHeaderTextColor: cleanStr(theme.tableHeaderTextColor, base.tableHeaderTextColor, 30),
    borderColor: cleanStr(theme.borderColor, base.borderColor, 30),
    footerColor: cleanStr(theme.footerColor, base.footerColor, 30),
    footerTextColor: cleanStr(theme.footerTextColor, base.footerTextColor, 30),
    accentTint: cleanStr(theme.accentTint, base.accentTint, 30),

    fontFamily: cleanStr(theme.fontFamily, base.fontFamily, 60) as InvoiceFontFamily,
    fontSize:
      theme.fontSize === 'xs' ||
      theme.fontSize === 'sm' ||
      theme.fontSize === 'md' ||
      theme.fontSize === 'lg'
        ? theme.fontSize
        : base.fontSize,
    headingSize:
      theme.headingSize === 'sm' ||
      theme.headingSize === 'md' ||
      theme.headingSize === 'lg' ||
      theme.headingSize === 'xl'
        ? theme.headingSize
        : base.headingSize,
    textWeight:
      theme.textWeight === 'normal' ||
      theme.textWeight === 'medium' ||
      theme.textWeight === 'semibold' ||
      theme.textWeight === 'bold'
        ? theme.textWeight
        : base.textWeight,
    textAlignment:
      theme.textAlignment === 'left' ||
      theme.textAlignment === 'center' ||
      theme.textAlignment === 'right'
        ? theme.textAlignment
        : base.textAlignment,

    headerStyle: cleanStr(theme.headerStyle, base.headerStyle, 40) as InvoiceHeaderStyle,
    bodyArchitecture: cleanStr(
      theme.bodyArchitecture,
      base.bodyArchitecture,
      40
    ) as InvoiceBodyArchitecture,
    headerPosition: cleanStr(theme.headerPosition, base.headerPosition, 40) as InvoiceHeaderPosition,
    logoPosition: cleanStr(theme.logoPosition, base.logoPosition, 20) as InvoiceLogoPosition,
    titlePosition: cleanStr(theme.titlePosition, base.titlePosition, 30) as InvoiceTitlePosition,
    customerPosition: cleanStr(
      theme.customerPosition,
      base.customerPosition,
      30
    ) as InvoiceCustomerPosition,
    tableLayout: cleanStr(theme.tableLayout, base.tableLayout, 30) as InvoiceTableLayout,
    paymentLayout: cleanStr(theme.paymentLayout, base.paymentLayout, 30) as InvoicePaymentLayout,
    footerLayout: cleanStr(theme.footerLayout, base.footerLayout, 30) as InvoiceFooterLayout,
    signaturePosition: cleanStr(
      theme.signaturePosition,
      base.signaturePosition,
      30
    ) as InvoiceSignaturePosition,
    borderRadius: cleanStr(theme.borderRadius, base.borderRadius, 20) as
      | '0px'
      | '4px'
      | '10px'
      | '16px',
    borderStyle:
      theme.borderStyle === 'solid' ||
      theme.borderStyle === 'double' ||
      theme.borderStyle === 'dashed'
        ? theme.borderStyle
        : base.borderStyle,
    surfacePattern: cleanStr(theme.surfacePattern, base.surfacePattern, 30) as
      | 'none'
      | 'subtle-grid'
      | 'top-tint'
      | 'corner-glow'
      | 'sidebar-wash',
    orientation: theme.orientation === 'landscape' ? 'landscape' : 'portrait',

    showTaxGst: theme.showTaxGst !== undefined ? Boolean(theme.showTaxGst) : true,
    showBankDetails: theme.showBankDetails !== undefined ? Boolean(theme.showBankDetails) : true,
    showUpiDetails: theme.showUpiDetails !== undefined ? Boolean(theme.showUpiDetails) : true,
    showSocialIcons: theme.showSocialIcons !== undefined ? Boolean(theme.showSocialIcons) : true,
    showTerms: theme.showTerms !== undefined ? Boolean(theme.showTerms) : true,
    invoiceHeadingText: cleanStr(theme.invoiceHeadingText, 'INVOICE', 60)
  };

  void options;
  return out;
}
