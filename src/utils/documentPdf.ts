import { jsPDF } from 'jspdf';
import {
  DocumentSettingsSnapshot,
  InvoiceOrientation,
  InvoiceThemeConfig,
  Order,
  ShippingLabelFormat,
  StoreSettingsData
} from '../types';
import { STORE_INFO } from '../data/mockData';
import {
  DEFAULT_INVOICE_THEME,
  getBuiltInThemeById
} from '../data/invoiceThemes';

export const DEFAULT_INVOICE_FOOTER =
  'Thank you for shopping with KLASSY PRINT! Customized gifts crafted with care in Rajpur, Rohtas.';

export const DEFAULT_INVOICE_TERMS =
  '1. Custom printed gift items are crafted on order and verified for print clarity.\n2. Contact +91 9905542661 within 48 hours for transit damage support.';

export function buildDocumentSettingsFromStore(
  storeSettings: StoreSettingsData
): DocumentSettingsSnapshot {
  return {
    ownerName: (storeSettings.ownerName || STORE_INFO.owner).trim(),
    businessName: (storeSettings.businessName || STORE_INFO.name).trim(),
    businessLogo: (storeSettings.businessLogo || STORE_INFO.logo).trim(),
    warehouseAddress: (
      storeSettings.warehouseAddress ||
      storeSettings.storeAddress ||
      STORE_INFO.address
    ).trim(),
    mobileNumber: (storeSettings.storePhone || STORE_INFO.phone).trim(),
    whatsappNumber: (storeSettings.whatsappNumber || STORE_INFO.whatsapp).trim(),
    businessEmail: storeSettings.businessEmail?.trim() || STORE_INFO.email,
    businessWebsite: storeSettings.businessWebsite?.trim() || 'https://klassyprint.in',
    gstNumber: storeSettings.gstNumber?.trim() || undefined,
    bankName: storeSettings.bankName?.trim() || undefined,
    bankAccountNumber: storeSettings.bankAccountNumber?.trim() || undefined,
    bankIfsc: storeSettings.bankIfsc?.trim() || undefined,
    upiId: storeSettings.upiId?.trim() || `${STORE_INFO.phone}@upi`,
    defaultGstRate:
      typeof storeSettings.defaultGstRate === 'number' ? storeSettings.defaultGstRate : 0,
    invoiceTerms: (storeSettings.invoiceTerms || DEFAULT_INVOICE_TERMS).trim(),
    socialInstagram: storeSettings.socialInstagram?.trim() || '@klassyprint',
    socialFacebook: storeSettings.socialFacebook?.trim() || 'Klassy Print Rajpur',
    socialYoutube: storeSettings.socialYoutube?.trim() || undefined,
    invoiceDesign: storeSettings.invoiceDesign || 'classic',
    shippingLabelDesign: storeSettings.shippingLabelDesign || 'standard',
    shippingLabelFormat: storeSettings.shippingLabelFormat || '4x6',
    signatureImage: storeSettings.signatureImage || undefined,
    stampImage: storeSettings.stampImage || undefined,
    invoiceFooter: (storeSettings.invoiceFooter || DEFAULT_INVOICE_FOOTER).trim()
  };
}

export function resolveOrderDocumentSettings(
  order: Order,
  storeSettings: StoreSettingsData,
  overrideSnapshot?: Partial<DocumentSettingsSnapshot>
): DocumentSettingsSnapshot {
  const base = buildDocumentSettingsFromStore(storeSettings);
  const snap = order.documentSettingsSnapshot;
  return {
    ...base,
    ...(snap || {}),
    ...(overrideSnapshot || {}),
    ownerName:
      overrideSnapshot?.ownerName ||
      snap?.ownerName ||
      base.ownerName ||
      STORE_INFO.owner,
    businessName:
      overrideSnapshot?.businessName ||
      snap?.businessName ||
      base.businessName ||
      STORE_INFO.name,
    businessLogo:
      overrideSnapshot?.businessLogo ||
      snap?.businessLogo ||
      base.businessLogo ||
      STORE_INFO.logo,
    warehouseAddress:
      overrideSnapshot?.warehouseAddress ||
      snap?.warehouseAddress ||
      base.warehouseAddress ||
      STORE_INFO.address,
    mobileNumber:
      overrideSnapshot?.mobileNumber ||
      snap?.mobileNumber ||
      base.mobileNumber ||
      STORE_INFO.phone,
    whatsappNumber:
      overrideSnapshot?.whatsappNumber ||
      snap?.whatsappNumber ||
      base.whatsappNumber ||
      STORE_INFO.whatsapp,
    businessEmail:
      overrideSnapshot?.businessEmail ?? snap?.businessEmail ?? base.businessEmail,
    businessWebsite:
      overrideSnapshot?.businessWebsite ?? snap?.businessWebsite ?? base.businessWebsite,
    gstNumber: overrideSnapshot?.gstNumber ?? snap?.gstNumber ?? base.gstNumber,
    bankName: overrideSnapshot?.bankName ?? snap?.bankName ?? base.bankName,
    bankAccountNumber:
      overrideSnapshot?.bankAccountNumber ?? snap?.bankAccountNumber ?? base.bankAccountNumber,
    bankIfsc: overrideSnapshot?.bankIfsc ?? snap?.bankIfsc ?? base.bankIfsc,
    upiId: overrideSnapshot?.upiId ?? snap?.upiId ?? base.upiId,
    defaultGstRate:
      overrideSnapshot?.defaultGstRate ?? snap?.defaultGstRate ?? base.defaultGstRate ?? 0,
    invoiceTerms:
      overrideSnapshot?.invoiceTerms ?? snap?.invoiceTerms ?? base.invoiceTerms,
    socialInstagram:
      overrideSnapshot?.socialInstagram ?? snap?.socialInstagram ?? base.socialInstagram,
    socialFacebook:
      overrideSnapshot?.socialFacebook ?? snap?.socialFacebook ?? base.socialFacebook,
    socialYoutube:
      overrideSnapshot?.socialYoutube ?? snap?.socialYoutube ?? base.socialYoutube,
    invoiceDesign:
      overrideSnapshot?.invoiceDesign || snap?.invoiceDesign || base.invoiceDesign || 'classic',
    shippingLabelDesign:
      overrideSnapshot?.shippingLabelDesign ||
      snap?.shippingLabelDesign ||
      base.shippingLabelDesign ||
      'standard',
    shippingLabelFormat:
      overrideSnapshot?.shippingLabelFormat ||
      snap?.shippingLabelFormat ||
      base.shippingLabelFormat ||
      '4x6',
    invoiceFooter:
      overrideSnapshot?.invoiceFooter ||
      snap?.invoiceFooter ||
      base.invoiceFooter ||
      DEFAULT_INVOICE_FOOTER
  };
}

export function resolveOrderInvoiceTheme(
  order: Order,
  storeSettings: StoreSettingsData,
  customThemes: InvoiceThemeConfig[] = [],
  themeOverride?: InvoiceThemeConfig | null
): InvoiceThemeConfig {
  if (themeOverride) return themeOverride;
  if (order.invoiceThemeSnapshot) return order.invoiceThemeSnapshot;
  if (order.invoiceThemeId) {
    const matchedCustom = customThemes.find((t) => t.id === order.invoiceThemeId);
    if (matchedCustom) return matchedCustom;
    const matchedBuiltIn = getBuiltInThemeById(order.invoiceThemeId);
    if (matchedBuiltIn) return matchedBuiltIn;
  }

  // Legacy order design fallback if created prior to Theme Studio
  if (order.documentSettingsSnapshot?.invoiceDesign && !storeSettings.defaultInvoiceTheme) {
    if (order.documentSettingsSnapshot.invoiceDesign === 'modern') {
      return getBuiltInThemeById('kyg-corp-01') || DEFAULT_INVOICE_THEME;
    }
    if (order.documentSettingsSnapshot.invoiceDesign === 'minimal') {
      return getBuiltInThemeById('kyg-minimal-01') || DEFAULT_INVOICE_THEME;
    }
  }

  if (storeSettings.defaultInvoiceTheme) return storeSettings.defaultInvoiceTheme;
  if (storeSettings.defaultInvoiceThemeId) {
    const matched =
      customThemes.find((t) => t.id === storeSettings.defaultInvoiceThemeId) ||
      getBuiltInThemeById(storeSettings.defaultInvoiceThemeId);
    if (matched) return matched;
  }
  return DEFAULT_INVOICE_THEME;
}

export function getOrderInvoiceNumber(order: Order): string {
  if (order.invoiceNumber && order.invoiceNumber.trim()) {
    return order.invoiceNumber.trim();
  }
  const cleanId = order.id.replace(/^(KYG|KP)-/i, '').replace(/[^A-Za-z0-9-]/g, '');
  return `INV-KYG-${cleanId}`;
}

export function getOrderInvoiceDate(order: Order): string {
  return order.invoiceDate || order.date || new Date().toISOString().split('T')[0];
}

export function getOrderPaymentModeBadge(order: Order): 'COD' | 'PREPAID' {
  if (order.paymentStatus === 'Paid' || order.paymentMethod !== 'COD') {
    return 'PREPAID';
  }
  return 'COD';
}

export function getOrderTotalQuantity(order: Order): number {
  return order.items.reduce((sum, item) => sum + Math.max(1, Number(item.quantity) || 1), 0);
}

function getSafeImageFormat(dataUrl: string): 'JPEG' | 'PNG' | 'WEBP' {
  if (dataUrl.startsWith('data:image/png')) return 'PNG';
  if (dataUrl.startsWith('data:image/webp')) return 'WEBP';
  return 'JPEG';
}

const resolvedImageCache = new Map<string, string>();

async function resolveImageDataUrl(src?: string): Promise<string | undefined> {
  if (!src) return undefined;
  const trimmed = src.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('data:image/')) return trimmed;
  const cached = resolvedImageCache.get(trimmed);
  if (cached) return cached;
  if (typeof window === 'undefined' || typeof Image === 'undefined') return undefined;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = Math.max(1, img.naturalWidth || 256);
        const h = Math.max(1, img.naturalHeight || 256);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(undefined);
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
        resolvedImageCache.set(trimmed, dataUrl);
        resolve(dataUrl);
      } catch {
        resolve(undefined);
      }
    };
    img.onerror = () => resolve(undefined);
    img.src = trimmed;
  });
}

function tryAddImage(
  pdf: jsPDF,
  dataUrl: string | undefined,
  x: number,
  y: number,
  w: number,
  h: number
): boolean {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return false;
  try {
    pdf.addImage(dataUrl, getSafeImageFormat(dataUrl), x, y, w, h, undefined, 'FAST');
    return true;
  } catch {
    return false;
  }
}

function formatRsAscii(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rs. ${safe.toLocaleString('en-IN')}`;
}

function sanitizePdfText(text: string): string {
  return String(text || '')
    .replace(/₹/g, 'Rs. ')
    .replace(/–|—/g, '-')
    .replace(/•|·/g, '|')
    .replace(/[^\x20-\x7E\n]/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function hexToRgb(hex: string, fallback: [number, number, number] = [15, 23, 42]): [number, number, number] {
  const cleaned = String(hex || '').replace('#', '').trim();
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  if (cleaned.length >= 6) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  return fallback;
}

export interface InvoicePdfOptions {
  theme?: InvoiceThemeConfig;
  orientation?: InvoiceOrientation;
  invoiceNumber?: string;
  invoiceDate?: string;
  dueDate?: string;
  gstRate?: number;
  documentNotes?: string;
}

export async function downloadInvoicePdf(
  order: Order,
  storeSettings: StoreSettingsData,
  overrideSnapshot?: Partial<DocumentSettingsSnapshot>,
  pdfOptions?: InvoicePdfOptions
): Promise<void> {
  const cfg = resolveOrderDocumentSettings(order, storeSettings, overrideSnapshot);
  const theme = resolveOrderInvoiceTheme(order, storeSettings, [], pdfOptions?.theme);
  const orientation = pdfOptions?.orientation || theme.orientation || 'portrait';
  const isLandscape = orientation === 'landscape';

  const invNo = (pdfOptions?.invoiceNumber || getOrderInvoiceNumber(order)).trim();
  const invDate = (pdfOptions?.invoiceDate || getOrderInvoiceDate(order)).trim();
  const dueDate =
    pdfOptions?.dueDate ||
    order.dueDate ||
    (() => {
      const base = Number.isNaN(Date.parse(invDate)) ? new Date() : new Date(invDate);
      base.setDate(base.getDate() + 7);
      return base.toISOString().split('T')[0];
    })();

  const paymentMode = getOrderPaymentModeBadge(order);
  const gstRateRaw =
    pdfOptions?.gstRate !== undefined
      ? pdfOptions.gstRate
      : order.gstRate !== undefined
      ? order.gstRate
      : cfg.defaultGstRate ?? 0;
  const gstRate = Math.max(0, Math.min(50, Number(gstRateRaw) || 0));

  const discountVal = Math.max(0, Number(order.discount) || 0);
  const subtotalVal = Math.max(0, Number(order.subtotal) || 0);
  const shippingVal = Math.max(0, Number(order.shipping) || 0);
  const taxableBase = Math.max(0, subtotalVal - discountVal);
  const gstAmount = gstRate > 0 ? Math.round((taxableBase * gstRate) / 100) : 0;
  const grandTotal =
    pdfOptions?.gstRate !== undefined && pdfOptions.gstRate !== order.gstRate
      ? taxableBase + shippingVal + gstAmount
      : Number(order.total) || taxableBase + shippingVal;

  const [logoDataUrl, sigDataUrl, stampDataUrl] = await Promise.all([
    resolveImageDataUrl(cfg.businessLogo || STORE_INFO.logo),
    resolveImageDataUrl(cfg.signatureImage),
    resolveImageDataUrl(cfg.stampImage)
  ]);

  const doc = new jsPDF({
    orientation,
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = isLandscape ? 297 : 210;
  const pageHeight = isLandscape ? 210 : 297;
  const margin = 13;

  const primaryRgb = hexToRgb(theme.primaryColor, [29, 78, 216]);
  const secondaryRgb = hexToRgb(theme.secondaryColor, [14, 165, 233]);
  const bgRgb = hexToRgb(theme.backgroundColor, [255, 255, 255]);
  const textRgb = hexToRgb(theme.textColor, [15, 23, 42]);
  const headerBgRgb = hexToRgb(theme.headerColor, [239, 246, 255]);
  const headerTextRgb = hexToRgb(theme.headerTextColor, [30, 58, 138]);
  const tblHeadRgb = hexToRgb(theme.tableHeaderColor, [29, 78, 216]);
  const tblHeadTextRgb = hexToRgb(theme.tableHeaderTextColor, [255, 255, 255]);
  const borderRgb = hexToRgb(theme.borderColor, [191, 219, 254]);
  const footerBgRgb = hexToRgb(theme.footerColor, [239, 246, 255]);
  const footerTextRgb = hexToRgb(theme.footerTextColor, [30, 64, 175]);
  const tintRgb = hexToRgb(theme.accentTint, [240, 249, 255]);

  const paintPageBackground = () => {
    doc.setFillColor(...bgRgb);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    if (theme.headerStyle === 'framed-box' || theme.borderStyle === 'double') {
      doc.setDrawColor(...primaryRgb);
      doc.setLineWidth(theme.borderStyle === 'double' ? 0.7 : 0.4);
      doc.rect(6, 6, pageWidth - 12, pageHeight - 12);
    }
  };

  paintPageBackground();

  const isSidebar = theme.bodyArchitecture === 'left-brand-sidebar';
  const sidebarW = isSidebar ? (isLandscape ? 72 : 58) : 0;
  const contentX = isSidebar ? margin + sidebarW : margin;
  const contentWidth = pageWidth - contentX - margin;
  let y = 14;

  const pdfFont =
    theme.fontFamily === 'Playfair Display' || theme.fontFamily === 'Cormorant Garamond'
      ? 'times'
      : theme.fontFamily === 'JetBrains Mono'
      ? 'courier'
      : 'helvetica';

  if (isSidebar) {
    // Full left sidebar panel
    doc.setFillColor(...headerBgRgb);
    doc.rect(0, 0, margin + sidebarW - 4, pageHeight, 'F');
    doc.setFillColor(...primaryRgb);
    doc.rect(margin + sidebarW - 4, 0, 1.5, pageHeight, 'F');

    let sy = 16;
    if (theme.logoPosition !== 'hidden') {
      if (logoDataUrl) {
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(margin, sy, 16, 16, 2, 2, 'F');
      }
      tryAddImage(doc, logoDataUrl, margin + 0.8, sy + 0.8, 14.4, 14.4);
      sy += 20;
    }

    doc.setTextColor(...headerTextRgb);
    doc.setFont(pdfFont, 'bold');
    doc.setFontSize(13);
    const bLines = doc.splitTextToSize(sanitizePdfText(cfg.businessName), sidebarW - 8);
    doc.text(bLines, margin, sy);
    sy += bLines.length * 5.5 + 2;

    doc.setFont(pdfFont, 'normal');
    doc.setFontSize(8);
    doc.text(`Owner: ${sanitizePdfText(cfg.ownerName)}`, margin, sy);
    sy += 4.5;
    doc.text(`Mob: +91 ${sanitizePdfText(cfg.mobileNumber)}`, margin, sy);
    sy += 4.5;
    if (cfg.businessEmail) {
      doc.text(sanitizePdfText(cfg.businessEmail), margin, sy);
      sy += 4.5;
    }
    if (cfg.gstNumber) {
      doc.setFont(pdfFont, 'bold');
      doc.text(`GSTIN: ${sanitizePdfText(cfg.gstNumber)}`, margin, sy);
      sy += 5.5;
    }
    doc.setFont(pdfFont, 'normal');
    const addrS = doc.splitTextToSize(sanitizePdfText(cfg.warehouseAddress), sidebarW - 8);
    doc.text(addrS, margin, sy);

    // Top main title right of sidebar
    doc.setTextColor(...primaryRgb);
    doc.setFont(pdfFont, 'bold');
    doc.setFontSize(18);
    doc.text(sanitizePdfText(theme.invoiceHeadingText || 'INVOICE'), contentX, 18);

    doc.setTextColor(...textRgb);
    doc.setFontSize(8.5);
    doc.setFont(pdfFont, 'normal');
    doc.text(`Invoice No: ${sanitizePdfText(invNo)}`, pageWidth - margin, 14, { align: 'right' });
    doc.text(`Date: ${sanitizePdfText(invDate)} | Due: ${sanitizePdfText(dueDate)}`, pageWidth - margin, 19, {
      align: 'right'
    });
    doc.text(`Order ID: ${sanitizePdfText(order.id)}`, pageWidth - margin, 24, { align: 'right' });
    y = 32;
  } else {
    // Top Header Styles
    const headerH = 34;
    if (theme.headerStyle === 'gradient-banner') {
      doc.setFillColor(...primaryRgb);
      doc.rect(0, 0, pageWidth / 2, headerH, 'F');
      doc.setFillColor(...secondaryRgb);
      doc.rect(pageWidth / 2, 0, pageWidth / 2, headerH, 'F');
    } else if (theme.headerStyle === 'solid-banner') {
      doc.setFillColor(...headerBgRgb);
      doc.rect(0, 0, pageWidth, headerH, 'F');
      doc.setFillColor(...primaryRgb);
      doc.rect(0, headerH, pageWidth, 1.5, 'F');
    } else if (theme.headerStyle === 'top-accent-bar') {
      doc.setFillColor(...primaryRgb);
      doc.rect(0, 0, pageWidth, 4, 'F');
      doc.setFillColor(...headerBgRgb);
      doc.rect(0, 4, pageWidth, headerH - 4, 'F');
    } else if (theme.headerStyle !== 'minimal-clean') {
      doc.setFillColor(...headerBgRgb);
      doc.rect(0, 0, pageWidth, headerH, 'F');
      doc.setDrawColor(...borderRgb);
      doc.line(margin, headerH, pageWidth - margin, headerH);
    }

    const useWhiteHdr = theme.headerStyle === 'gradient-banner';
    const hText: [number, number, number] = useWhiteHdr
      ? [255, 255, 255]
      : theme.headerStyle === 'minimal-clean'
      ? textRgb
      : headerTextRgb;

    const logoAdded =
      theme.logoPosition !== 'hidden'
        ? tryAddImage(
            doc,
            logoDataUrl,
            theme.logoPosition === 'right' ? pageWidth - margin - 15 : margin,
            9,
            15,
            15
          )
        : false;

    const isRightLogo = theme.logoPosition === 'right';
    const brandAlign: 'left' | 'right' = isRightLogo ? 'right' : 'left';
    const brandX = isRightLogo
      ? pageWidth - margin - (logoAdded ? 18 : 0)
      : margin + (logoAdded ? 18 : 0);

    doc.setTextColor(...hText);
    doc.setFont(pdfFont, 'bold');
    doc.setFontSize(15);
    doc.text(sanitizePdfText(cfg.businessName), brandX, 15, { align: brandAlign });
    doc.setFont(pdfFont, 'normal');
    doc.setFontSize(8);
    doc.text(
      `Owner: ${sanitizePdfText(cfg.ownerName)} | +91 ${sanitizePdfText(cfg.mobileNumber)}`,
      brandX,
      20.5,
      { align: brandAlign }
    );
    if (cfg.gstNumber || cfg.businessEmail) {
      doc.text(
        sanitizePdfText(
          [cfg.businessEmail, cfg.gstNumber ? `GSTIN: ${cfg.gstNumber}` : '']
            .filter(Boolean)
            .join(' | ')
        ),
        brandX,
        25.5,
        { align: brandAlign }
      );
    }

    const metaAlign: 'left' | 'right' = isRightLogo || theme.titlePosition === 'left' ? 'left' : 'right';
    const metaX = metaAlign === 'left' ? margin : pageWidth - margin;
    const headingRgb: [number, number, number] = useWhiteHdr ? [255, 255, 255] : primaryRgb;

    doc.setTextColor(...headingRgb);
    doc.setFont(pdfFont, 'bold');
    doc.setFontSize(14);
    doc.text(sanitizePdfText(theme.invoiceHeadingText || 'INVOICE'), metaX, 15, {
      align: metaAlign
    });
    doc.setTextColor(...hText);
    doc.setFont(pdfFont, 'normal');
    doc.setFontSize(8);
    doc.text(`No: ${sanitizePdfText(invNo)}`, metaX, 20.5, { align: metaAlign });
    doc.text(`Date: ${sanitizePdfText(invDate)} | Due: ${sanitizePdfText(dueDate)}`, metaX, 25, {
      align: metaAlign
    });
    doc.text(`Order: ${sanitizePdfText(order.id)}`, metaX, 29.5, { align: metaAlign });

    y = 42;
  }

  // Seller & Customer Cards
  const colW = (contentWidth - 6) / 2;
  doc.setDrawColor(...borderRgb);
  doc.setFillColor(...tintRgb);
  doc.roundedRect(contentX, y, colW, 34, 2, 2, 'FD');
  doc.setFillColor(...bgRgb);
  doc.roundedRect(contentX + colW + 6, y, colW, 34, 2, 2, 'FD');

  doc.setFont(pdfFont, 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...primaryRgb);
  doc.text('FROM / SELLER', contentX + 3.5, y + 5.5);

  doc.setTextColor(...textRgb);
  doc.setFontSize(9.5);
  doc.text(sanitizePdfText(cfg.businessName), contentX + 3.5, y + 10.5);
  doc.setFont(pdfFont, 'normal');
  doc.setFontSize(7.8);
  doc.text(`Owner: ${sanitizePdfText(cfg.ownerName)}`, contentX + 3.5, y + 15);
  const sellerAddr = doc.splitTextToSize(sanitizePdfText(cfg.warehouseAddress), colW - 7);
  doc.text(sellerAddr.slice(0, 2), contentX + 3.5, y + 19.5);
  doc.text(
    sanitizePdfText(
      `Mob: +91 ${cfg.mobileNumber}${cfg.businessWebsite ? ` | ${cfg.businessWebsite}` : ''}`
    ),
    contentX + 3.5,
    y + 30
  );

  const buyerX = contentX + colW + 9.5;
  doc.setFont(pdfFont, 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...primaryRgb);
  doc.text('BILL TO / SHIP TO', buyerX, y + 5.5);

  doc.setTextColor(...textRgb);
  doc.setFontSize(9.5);
  doc.text(sanitizePdfText(order.customerName), buyerX, y + 10.5);
  doc.setFont(pdfFont, 'normal');
  doc.setFontSize(7.8);
  doc.text(`Mobile: +91 ${sanitizePdfText(order.customerMobile)}`, buyerX, y + 15);
  const fullAddr = sanitizePdfText(
    `${order.shippingAddress.houseAddress}, ${order.shippingAddress.villageTown}, ${order.shippingAddress.district}, ${order.shippingAddress.state} - ${order.shippingAddress.pinCode}`
  );
  const buyerAddrLines = doc.splitTextToSize(fullAddr, colW - 7);
  doc.text(buyerAddrLines.slice(0, 3), buyerX, y + 19.5);

  y += 39;

  // Status Strip
  doc.setFillColor(...tintRgb);
  doc.roundedRect(contentX, y, contentWidth, 8.5, 1.5, 1.5, 'F');
  doc.setFont(pdfFont, 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(...textRgb);
  doc.text(`Payment: ${sanitizePdfText(order.paymentMethod)} (${paymentMode})`, contentX + 3.5, y + 5.6);
  doc.text(`Status: ${sanitizePdfText(order.paymentStatus)}`, contentX + contentWidth * 0.48, y + 5.6);
  doc.text(`Order: ${sanitizePdfText(order.status)}`, contentX + contentWidth - 3.5, y + 5.6, {
    align: 'right'
  });

  y += 12.5;

  const drawTableHeader = (topY: number) => {
    doc.setFillColor(...tblHeadRgb);
    doc.rect(contentX, topY, contentWidth, 8, 'F');
    doc.setTextColor(...tblHeadTextRgb);
    doc.setFont(pdfFont, 'bold');
    doc.setFontSize(8);
    doc.text('#', contentX + 3, topY + 5.5);
    doc.text('Product Description', contentX + 11, topY + 5.5);
    doc.text('Qty', contentX + contentWidth - 52, topY + 5.5, { align: 'right' });
    doc.text('Unit Price', contentX + contentWidth - 28, topY + 5.5, { align: 'right' });
    doc.text('Total', contentX + contentWidth - 3, topY + 5.5, { align: 'right' });
  };

  drawTableHeader(y);
  y += 8;

  const maxTableY = pageHeight - 58;
  order.items.forEach((item, index) => {
    const customNotes: string[] = [];
    if (item.customization?.customText) customNotes.push(`Text: "${item.customization.customText}"`);
    if (item.customization?.selectedSize) customNotes.push(`Size: ${item.customization.selectedSize}`);
    if (item.customization?.selectedColor) customNotes.push(`Color: ${item.customization.selectedColor}`);

    const descMaxW = contentWidth - 70;
    const nameLines = doc.splitTextToSize(sanitizePdfText(item.name), descMaxW);
    const noteLine = customNotes.length > 0 ? sanitizePdfText(customNotes.join(' | ')) : '';
    const rowH = Math.max(8.5, nameLines.length * 4.3 + (noteLine ? 4.2 : 0) + 3);

    if (y + rowH > maxTableY) {
      doc.addPage();
      paintPageBackground();
      y = 16;
      drawTableHeader(y);
      y += 8;
    }

    if (index % 2 === 1) {
      doc.setFillColor(...tintRgb);
      doc.rect(contentX, y, contentWidth, rowH, 'F');
    }
    doc.setDrawColor(...borderRgb);
    doc.line(contentX, y + rowH, contentX + contentWidth, y + rowH);

    doc.setTextColor(...textRgb);
    doc.setFont(pdfFont, 'bold');
    doc.setFontSize(8);
    doc.text(String(index + 1), contentX + 3, y + 5.2);
    doc.text(nameLines, contentX + 11, y + 5.2);
    if (noteLine) {
      doc.setFont(pdfFont, 'normal');
      doc.setFontSize(7.2);
      doc.text(noteLine.slice(0, 90), contentX + 11, y + 5.2 + nameLines.length * 4.3);
    }

    doc.setFont(pdfFont, 'normal');
    doc.setFontSize(8);
    doc.text(String(item.quantity), contentX + contentWidth - 52, y + 5.2, { align: 'right' });
    doc.text(formatRsAscii(item.price), contentX + contentWidth - 28, y + 5.2, { align: 'right' });
    doc.setFont(pdfFont, 'bold');
    doc.text(formatRsAscii(item.price * item.quantity), contentX + contentWidth - 3, y + 5.2, {
      align: 'right'
    });

    y += rowH;
  });

  y += 5;
  if (y > pageHeight - 54) {
    doc.addPage();
    paintPageBackground();
    y = 18;
  }

  // Bank / UPI & Totals
  const totalsW = 72;
  const totalsX = contentX + contentWidth - totalsW;
  const totalsH = gstRate > 0 ? 35 : 27;

  doc.setDrawColor(...borderRgb);
  doc.setFillColor(...tintRgb);
  doc.roundedRect(totalsX, y, totalsW, totalsH, 2, 2, 'FD');

  doc.setFont(pdfFont, 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...textRgb);
  let ty = y + 5.5;
  doc.text('Subtotal:', totalsX + 3.5, ty);
  doc.text(formatRsAscii(subtotalVal), contentX + contentWidth - 3.5, ty, { align: 'right' });
  ty += 5;

  doc.text('Discount:', totalsX + 3.5, ty);
  doc.text(`- ${formatRsAscii(discountVal)}`, contentX + contentWidth - 3.5, ty, {
    align: 'right'
  });
  ty += 5;

  if (gstRate > 0) {
    doc.text(`GST (${gstRate}%):`, totalsX + 3.5, ty);
    doc.text(formatRsAscii(gstAmount), contentX + contentWidth - 3.5, ty, { align: 'right' });
    ty += 5;
  }

  doc.text('Shipping:', totalsX + 3.5, ty);
  doc.text(
    shippingVal > 0 ? formatRsAscii(shippingVal) : 'FREE',
    contentX + contentWidth - 3.5,
    ty,
    { align: 'right' }
  );
  ty += 3.5;

  doc.setDrawColor(...primaryRgb);
  doc.line(totalsX + 3, ty, contentX + contentWidth - 3, ty);
  ty += 5;
  doc.setFont(pdfFont, 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...primaryRgb);
  doc.text('Grand Total:', totalsX + 3.5, ty);
  doc.text(formatRsAscii(grandTotal), contentX + contentWidth - 3.5, ty, { align: 'right' });

  // Left: Bank / UPI + Signature & Stamp
  let ly = y;
  doc.setTextColor(...textRgb);
  if (theme.showUpiDetails && cfg.upiId) {
    doc.setFont(pdfFont, 'bold');
    doc.setFontSize(7.5);
    doc.text(`UPI Pay: ${sanitizePdfText(cfg.upiId)}`, contentX, ly + 4);
    ly += 5;
  }
  if (theme.showBankDetails && cfg.bankName) {
    doc.setFont(pdfFont, 'normal');
    doc.setFontSize(7.2);
    doc.text(
      sanitizePdfText(
        `Bank: ${cfg.bankName}${cfg.bankAccountNumber ? ` | A/C: ${cfg.bankAccountNumber}` : ''}${
          cfg.bankIfsc ? ` | IFSC: ${cfg.bankIfsc}` : ''
        }`
      ),
      contentX,
      ly + 4
    );
    ly += 6;
  }

  const sigY = Math.max(ly + 1, y + 6);
  tryAddImage(doc, stampDataUrl, contentX, sigY, 18, 18);
  tryAddImage(doc, sigDataUrl, contentX + 22, sigY + 1, 30, 12);
  doc.setDrawColor(...borderRgb);
  doc.line(contentX + 22, sigY + 15, contentX + 66, sigY + 15);
  doc.setFont(pdfFont, 'bold');
  doc.setFontSize(7.2);
  doc.text(`Authorized Signatory - ${sanitizePdfText(cfg.ownerName)}`, contentX + 22, sigY + 19);

  // Footer
  const footerY = pageHeight - 13;
  doc.setFillColor(...footerBgRgb);
  doc.rect(contentX, footerY - 5, contentWidth, 12, 'F');
  doc.setFont(pdfFont, 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...footerTextRgb);
  const footerLines = doc.splitTextToSize(sanitizePdfText(cfg.invoiceFooter), contentWidth - 6);
  doc.text(footerLines.slice(0, 2), contentX + contentWidth / 2, footerY, { align: 'center' });

  doc.save(`${invNo}.pdf`);
}

export async function downloadShippingLabelPdf(
  order: Order,
  storeSettings: StoreSettingsData,
  formatOverride?: ShippingLabelFormat,
  overrideSnapshot?: Partial<DocumentSettingsSnapshot>
): Promise<void> {
  const cfg = resolveOrderDocumentSettings(order, storeSettings, overrideSnapshot);
  const fmt = formatOverride || cfg.shippingLabelFormat || '4x6';
  const paymentMode = getOrderPaymentModeBadge(order);
  const totalQty = getOrderTotalQuantity(order);
  const productSummary = order.items.map((i) => `${i.name} (x${i.quantity})`).join(', ');
  const logoDataUrl = await resolveImageDataUrl(cfg.businessLogo || STORE_INFO.logo);
  const stampDataUrl = await resolveImageDataUrl(cfg.stampImage);

  // Use mm consistently for exact sizing: 4x6 in = 101.6 x 152.4 mm; A4 = 210 x 297 mm
  const isThermal = fmt === '4x6';
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: isThermal ? [101.6, 152.4] : 'a4'
  });

  const pageW = isThermal ? 101.6 : 210;
  const margin = isThermal ? 5 : 16;
  const w = pageW - margin * 2;
  let y = isThermal ? 5 : 16;

  // Outer Label Box
  const boxHeight = isThermal ? 142.4 : 185;
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.5);
  doc.rect(margin, y, w, boxHeight);

  // Top Banner: Logo + Business Name + Payment Badge
  const headerH = isThermal ? 16 : 24;
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, y, w, headerH, 'F');

  const logoSize = isThermal ? 11 : 16;
  if (logoDataUrl) {
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(margin + 3, y + 2.5, logoSize, logoSize, 1.5, 1.5, 'F');
  }
  const logoOk = tryAddImage(
    doc,
    logoDataUrl,
    margin + 3.5,
    y + 3,
    logoSize - 1,
    logoSize - 1
  );
  if (!logoOk) {
    doc.setFillColor(37, 99, 235);
    doc.roundedRect(margin + 3, y + 3, logoSize, logoSize, 1.5, 1.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(isThermal ? 8 : 11);
    doc.text('KYG', margin + 3 + logoSize / 2, y + 3 + logoSize * 0.65, { align: 'center' });
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(isThermal ? 11 : 16);
  doc.text(sanitizePdfText(cfg.businessName), margin + logoSize + 6, y + (isThermal ? 7.5 : 11));
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(isThermal ? 6.5 : 9);
  doc.text(
    `SHIPPING LABEL (${fmt})`,
    margin + logoSize + 6,
    y + (isThermal ? 12 : 17.5)
  );

  // Payment Mode Badge inside Header Right
  const badgeW = isThermal ? 26 : 38;
  const badgeH = isThermal ? 10 : 14;
  doc.setFillColor(paymentMode === 'COD' ? 245 : 16, paymentMode === 'COD' ? 158 : 185, paymentMode === 'COD' ? 11 : 129);
  doc.roundedRect(margin + w - badgeW - 3, y + (headerH - badgeH) / 2, badgeW, badgeH, 1.5, 1.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(isThermal ? 8 : 11);
  doc.text(paymentMode, margin + w - badgeW / 2 - 3, y + headerH / 2 + (isThermal ? 2.5 : 3.5), {
    align: 'center'
  });

  y += headerH;

  // Order ID & Tracking Strip
  const stripH = isThermal ? 14 : 20;
  doc.setDrawColor(15, 23, 42);
  doc.line(margin, y + stripH, margin + w, y + stripH);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(isThermal ? 7 : 9);
  doc.text('ORDER ID:', margin + 3, y + (isThermal ? 5 : 7));
  doc.setFontSize(isThermal ? 10 : 14);
  doc.text(sanitizePdfText(order.id), margin + 3, y + (isThermal ? 11 : 15));

  if (paymentMode === 'COD') {
    doc.setFontSize(isThermal ? 7 : 9);
    doc.text('COLLECT CASH:', margin + w - 3, y + (isThermal ? 5 : 7), { align: 'right' });
    doc.setFontSize(isThermal ? 10 : 14);
    doc.text(formatRsAscii(order.total), margin + w - 3, y + (isThermal ? 11 : 15), {
      align: 'right'
    });
  } else {
    doc.setFontSize(isThermal ? 7 : 9);
    doc.text('PREPAID ORDER', margin + w - 3, y + (isThermal ? 5 : 7), { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(isThermal ? 7.5 : 10);
    doc.text('Do Not Collect Cash', margin + w - 3, y + (isThermal ? 11 : 15), { align: 'right' });
  }

  y += stripH;

  // TO / CUSTOMER (Prominent Ship-To Block)
  const toH = isThermal ? 42 : 52;
  doc.line(margin, y + toH, margin + w, y + toH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(isThermal ? 7.5 : 10);
  doc.setTextColor(37, 99, 235);
  doc.text('TO / CUSTOMER:', margin + 3, y + (isThermal ? 5.5 : 7));

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(isThermal ? 10 : 14);
  doc.text(sanitizePdfText(order.customerName), margin + 3, y + (isThermal ? 11.5 : 14));

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(isThermal ? 8 : 11);
  doc.text(`Mobile: +91 ${sanitizePdfText(order.customerMobile)}`, margin + 3, y + (isThermal ? 16.5 : 21));

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(isThermal ? 7.5 : 10.5);
  const custAddress = sanitizePdfText(
    `${order.shippingAddress.houseAddress}, ${order.shippingAddress.villageTown}, ${order.shippingAddress.district}, ${order.shippingAddress.state}`
  );
  const toLines = doc.splitTextToSize(custAddress, w - 6);
  doc.text(toLines.slice(0, 3), margin + 3, y + (isThermal ? 21.5 : 28));

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(isThermal ? 9.5 : 13);
  doc.text(`PIN CODE: ${sanitizePdfText(order.shippingAddress.pinCode)}`, margin + 3, y + toH - 3.5);

  y += toH;

  // Package & Product Details
  const pkgH = isThermal ? 22 : 28;
  doc.line(margin, y + pkgH, margin + w, y + pkgH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(isThermal ? 7 : 9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`PACKAGE QUANTITY: ${totalQty} ${totalQty === 1 ? 'Unit' : 'Units'}`, margin + 3, y + (isThermal ? 5 : 7));
  doc.text(`PAYMENT: ${paymentMode}`, margin + w - 3, y + (isThermal ? 5 : 7), { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(isThermal ? 7 : 9.5);
  const itemLines = doc.splitTextToSize(`Products: ${sanitizePdfText(productSummary)}`, w - 6);
  doc.text(itemLines.slice(0, 3), margin + 3, y + (isThermal ? 9.5 : 13.5));

  y += pkgH;

  // FROM / SELLER Block
  const fromH = isThermal ? 24 : 32;
  doc.line(margin, y + fromH, margin + w, y + fromH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(isThermal ? 7 : 9.5);
  doc.setTextColor(71, 85, 105);
  doc.text('FROM / SELLER:', margin + 3, y + (isThermal ? 4.5 : 6.5));
  doc.setTextColor(15, 23, 42);
  doc.text(
    `${sanitizePdfText(cfg.businessName)} (Owner: ${sanitizePdfText(cfg.ownerName)})`,
    margin + 3,
    y + (isThermal ? 9 : 12.5)
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(isThermal ? 6.8 : 9);
  const fromLines = doc.splitTextToSize(sanitizePdfText(cfg.warehouseAddress), w - 26);
  doc.text(fromLines.slice(0, 2), margin + 3, y + (isThermal ? 13 : 18));
  doc.setFont('helvetica', 'bold');
  doc.text(`Mobile: ${sanitizePdfText(cfg.mobileNumber)}`, margin + 3, y + fromH - 2.5);

  // Optional Stamp on Seller Block
  tryAddImage(
    doc,
    stampDataUrl,
    margin + w - (isThermal ? 18 : 26),
    y + 3,
    isThermal ? 15 : 22,
    isThermal ? 15 : 22
  );

  y += fromH;

  // Signature Boxes (Customer Signature Box + Delivery Person Signature Box)
  const sigBoxH = boxHeight - (headerH + stripH + toH + pkgH + fromH);
  const halfW = w / 2;
  doc.line(margin + halfW, y, margin + halfW, y + sigBoxH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(isThermal ? 6.5 : 8.5);
  doc.setTextColor(51, 65, 85);
  doc.text('Customer Signature Box', margin + 3, y + 5);
  doc.text('Delivery Person Signature Box', margin + halfW + 3, y + 5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(isThermal ? 5.5 : 7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Received in good condition', margin + 3, y + sigBoxH - 3);
  doc.text('Verified delivery & ID', margin + halfW + 3, y + sigBoxH - 3);

  doc.save(`SHIPPING-LABEL-${fmt}-${order.id}.pdf`);
}
