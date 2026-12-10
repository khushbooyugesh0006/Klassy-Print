import React from 'react';
import {
  Globe,
  Mail,
  Phone,
  Instagram,
  Facebook,
  Youtube,
  Building2,
  QrCode,
  ShieldCheck
} from 'lucide-react';
import {
  DocumentSettingsSnapshot,
  InvoiceOrientation,
  InvoiceThemeConfig,
  Order
} from '../../types';
import { STORE_INFO } from '../../data/mockData';
import {
  getOrderInvoiceDate,
  getOrderInvoiceNumber,
  getOrderPaymentModeBadge
} from '../../utils/documentPdf';

export interface ThemedInvoiceEdits {
  invoiceNumber?: string;
  invoiceDate?: string;
  dueDate?: string;
  gstRate?: number;
  documentNotes?: string;
}

interface ThemedInvoiceRendererProps {
  order: Order;
  settings: DocumentSettingsSnapshot;
  theme: InvoiceThemeConfig;
  orientationOverride?: InvoiceOrientation;
  edits?: ThemedInvoiceEdits;
}

const FONT_STACK: Record<InvoiceThemeConfig['fontFamily'], string> = {
  'Plus Jakarta Sans': '"Plus Jakarta Sans", system-ui, sans-serif',
  Outfit: '"Outfit", system-ui, sans-serif',
  'Playfair Display': '"Playfair Display", Georgia, serif',
  'DM Sans': '"DM Sans", system-ui, sans-serif',
  Manrope: '"Manrope", system-ui, sans-serif',
  'Cormorant Garamond': '"Cormorant Garamond", Georgia, serif',
  'JetBrains Mono': '"JetBrains Mono", monospace'
};

const FONT_SIZE_PX: Record<InvoiceThemeConfig['fontSize'], string> = {
  xs: '11px',
  sm: '12px',
  md: '13px',
  lg: '14px'
};

const HEADING_SIZE_PX: Record<InvoiceThemeConfig['headingSize'], string> = {
  sm: '16px',
  md: '20px',
  lg: '24px',
  xl: '28px'
};

const FONT_WEIGHT_NUM: Record<InvoiceThemeConfig['textWeight'], number> = {
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700
};

export function computeInvoiceDueDate(invoiceDateStr: string, explicitDue?: string): string {
  if (explicitDue && explicitDue.trim()) return explicitDue.trim();
  const parsed = Date.parse(invoiceDateStr);
  const base = Number.isNaN(parsed) ? new Date() : new Date(parsed);
  base.setDate(base.getDate() + 7);
  return base.toISOString().split('T')[0];
}

export const ThemedInvoiceRenderer: React.FC<ThemedInvoiceRendererProps> = ({
  order,
  settings,
  theme,
  orientationOverride,
  edits
}) => {
  const effectiveOrientation = orientationOverride || theme.orientation || 'portrait';
  const isLandscape = effectiveOrientation === 'landscape';

  const invoiceNo = (edits?.invoiceNumber || getOrderInvoiceNumber(order)).trim();
  const invoiceDate = (edits?.invoiceDate || getOrderInvoiceDate(order)).trim();
  const dueDate = computeInvoiceDueDate(invoiceDate, edits?.dueDate ?? order.dueDate);
  const paymentMode = getOrderPaymentModeBadge(order);

  const gstRateRaw =
    edits?.gstRate !== undefined
      ? edits.gstRate
      : order.gstRate !== undefined
      ? order.gstRate
      : settings.defaultGstRate ?? 0;
  const gstRate = Math.max(0, Math.min(50, Number(gstRateRaw) || 0));

  const discountVal = Math.max(0, Number(order.discount) || 0);
  const subtotalVal = Math.max(0, Number(order.subtotal) || 0);
  const shippingVal = Math.max(0, Number(order.shipping) || 0);
  const taxableBase = Math.max(0, subtotalVal - discountVal);
  const gstAmount = gstRate > 0 ? Math.round((taxableBase * gstRate) / 100) : 0;
  const cgstAmount = Math.round(gstAmount / 2);
  const sgstAmount = gstAmount - cgstAmount;
  const computedGrandTotal =
    edits?.gstRate !== undefined && edits.gstRate !== order.gstRate
      ? taxableBase + shippingVal + gstAmount
      : Number(order.total) || taxableBase + shippingVal;

  const fullCustomerAddress = `${order.shippingAddress.houseAddress}, ${order.shippingAddress.villageTown}, ${order.shippingAddress.district}, ${order.shippingAddress.state} - ${order.shippingAddress.pinCode}`;
  const headingLabel = theme.invoiceHeadingText || 'INVOICE';
  const showGst = theme.showTaxGst && (gstRate > 0 || Boolean(settings.gstNumber));

  const paperStyle: React.CSSProperties = {
    fontFamily: FONT_STACK[theme.fontFamily] || FONT_STACK['Plus Jakarta Sans'],
    fontSize: FONT_SIZE_PX[theme.fontSize] || '12px',
    fontWeight: FONT_WEIGHT_NUM[theme.textWeight] || 500,
    backgroundColor: theme.backgroundColor,
    color: theme.textColor,
    borderColor: theme.borderColor,
    borderStyle: theme.borderStyle === 'dashed' ? 'dashed' : theme.borderStyle === 'double' ? 'double' : 'solid',
    borderWidth:
      theme.borderStyle === 'double'
        ? '4px'
        : theme.headerStyle === 'framed-box'
        ? '2px'
        : '1px',
    borderRadius: theme.borderRadius,
    textAlign: theme.textAlignment,
    maxWidth: isLandscape ? '1123px' : '794px'
  };

  if (theme.surfacePattern === 'subtle-grid') {
    paperStyle.backgroundImage = `radial-gradient(${theme.borderColor} 0.7px, transparent 0.7px)`;
    paperStyle.backgroundSize = '16px 16px';
  } else if (theme.surfacePattern === 'corner-glow') {
    paperStyle.backgroundImage = `radial-gradient(circle at top right, ${theme.accentTint}, transparent 45%)`;
  }

  const isSidebar = theme.bodyArchitecture === 'left-brand-sidebar';

  const getHeaderStyleObj = (): React.CSSProperties => {
    if (theme.headerStyle === 'gradient-banner') {
      return {
        background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})`,
        color: '#FFFFFF',
        borderBottom: `3px solid ${theme.primaryColor}`
      };
    }
    if (theme.headerStyle === 'solid-banner') {
      return {
        backgroundColor: theme.headerColor,
        color: theme.headerTextColor,
        borderBottom: `3px solid ${theme.primaryColor}`
      };
    }
    if (theme.headerStyle === 'top-accent-bar') {
      return {
        backgroundColor: theme.headerColor,
        color: theme.headerTextColor,
        borderTop: `6px solid ${theme.primaryColor}`,
        borderBottom: `1px solid ${theme.borderColor}`
      };
    }
    if (theme.headerStyle === 'double-rule') {
      return {
        backgroundColor: theme.headerColor,
        color: theme.headerTextColor,
        borderTop: `4px double ${theme.primaryColor}`,
        borderBottom: `4px double ${theme.primaryColor}`
      };
    }
    if (theme.headerStyle === 'minimal-clean') {
      return {
        backgroundColor: 'transparent',
        color: theme.textColor,
        borderBottom: `1px solid ${theme.borderColor}`
      };
    }
    return {
      backgroundColor: theme.headerColor,
      color: theme.headerTextColor,
      borderBottom: `2px solid ${theme.borderColor}`
    };
  };

  const renderLogoAndBrand = (compact = false) => {
    const logoSrc = settings.businessLogo || STORE_INFO.logo;
    const isHiddenLogo = theme.logoPosition === 'hidden';
    const alignCenter = theme.headerPosition === 'centered' || theme.logoPosition === 'center';

    return (
      <div
        className={`flex items-center gap-3 ${
          alignCenter
            ? 'flex-col text-center justify-center'
            : theme.logoPosition === 'right'
            ? 'flex-row-reverse text-right'
            : 'flex-row text-left'
        }`}
      >
        {!isHiddenLogo && (
          <img
            src={logoSrc}
            alt={settings.businessName}
            className={`${compact ? 'w-11 h-11' : 'w-13 h-13'} object-contain bg-white border p-1 shrink-0`}
            style={{
              borderColor: theme.borderColor,
              borderRadius: theme.borderRadius === '0px' ? '2px' : '8px'
            }}
          />
        )}
        <div className="min-w-0">
          <div
            className="font-black tracking-tight leading-tight uppercase"
            style={{ fontSize: HEADING_SIZE_PX[theme.headingSize] }}
          >
            {settings.businessName}
          </div>
          <div className="text-[11px] opacity-85 font-semibold mt-0.5">
            Owner: {settings.ownerName}
          </div>
          <div className="text-[10.5px] opacity-80 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-0.5 justify-start">
            <span>+91 {settings.mobileNumber}</span>
            {settings.businessEmail && <span>{settings.businessEmail}</span>}
            {settings.gstNumber && <span>GSTIN: {settings.gstNumber}</span>}
          </div>
        </div>
      </div>
    );
  };

  const renderTitleMeta = () => {
    const isCenter = theme.titlePosition === 'center' || theme.headerPosition === 'centered';
    const isLeft = theme.titlePosition === 'left';
    return (
      <div
        className={`space-y-0.5 ${
          isCenter ? 'text-center' : isLeft ? 'text-left' : 'sm:text-right'
        }`}
      >
        <div
          className="font-black tracking-widest uppercase leading-none"
          style={{
            fontSize: theme.headingSize === 'xl' ? '22px' : '18px',
            color:
              theme.headerStyle === 'solid-banner' || theme.headerStyle === 'gradient-banner'
                ? theme.headerStyle === 'gradient-banner'
                  ? '#FFFFFF'
                  : theme.headerTextColor
                : theme.primaryColor
          }}
        >
          {headingLabel}
        </div>
        <div className="font-mono font-bold text-[11px] pt-1">No: {invoiceNo}</div>
        <div className="text-[11px] opacity-85">
          Date: <strong>{invoiceDate}</strong> · Due: <strong>{dueDate}</strong>
        </div>
        <div className="text-[11px] font-mono font-bold">Order ID: {order.id}</div>
      </div>
    );
  };

  const renderPartySection = () => {
    const sellerBoxStyle: React.CSSProperties = {
      backgroundColor: theme.customerPosition === 'right-highlight' ? 'transparent' : theme.accentTint,
      borderColor: theme.borderColor,
      borderRadius: theme.borderRadius
    };
    const buyerBoxStyle: React.CSSProperties = {
      backgroundColor: theme.customerPosition === 'right-highlight' ? theme.accentTint : theme.backgroundColor,
      borderColor:
        theme.customerPosition === 'right-highlight' ? theme.primaryColor : theme.borderColor,
      borderRadius: theme.borderRadius
    };

    const gridCols =
      theme.customerPosition === 'stacked'
        ? 'grid-cols-1'
        : 'grid-cols-1 sm:grid-cols-2';

    return (
      <div className={`grid ${gridCols} gap-3.5`}>
        <div className="p-3.5 border space-y-1" style={sellerBoxStyle}>
          <div
            className="text-[10px] font-black uppercase tracking-wider"
            style={{ color: theme.primaryColor }}
          >
            From / Seller Details
          </div>
          <div className="font-extrabold text-[13px]">{settings.businessName}</div>
          <div className="font-semibold opacity-85">Owner: {settings.ownerName}</div>
          <div className="opacity-80 leading-relaxed">{settings.warehouseAddress}</div>
          <div className="text-[11px] font-semibold flex flex-wrap gap-x-3 gap-y-0.5 pt-0.5">
            <span className="inline-flex items-center gap-1">
              <Phone className="w-3 h-3" /> +91 {settings.mobileNumber}
            </span>
            {settings.businessEmail && (
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3 h-3" /> {settings.businessEmail}
              </span>
            )}
            {settings.businessWebsite && (
              <span className="inline-flex items-center gap-1">
                <Globe className="w-3 h-3" /> {settings.businessWebsite}
              </span>
            )}
          </div>
          {settings.gstNumber && (
            <div className="text-[10.5px] font-mono font-bold pt-0.5">
              GSTIN: {settings.gstNumber}
            </div>
          )}
        </div>

        <div className="p-3.5 border space-y-1" style={buyerBoxStyle}>
          <div
            className="text-[10px] font-black uppercase tracking-wider"
            style={{ color: theme.primaryColor }}
          >
            Bill To / Ship To
          </div>
          <div className="font-extrabold text-[13px]">{order.customerName}</div>
          <div className="font-semibold opacity-90">Mobile: +91 {order.customerMobile}</div>
          <div className="opacity-80 leading-relaxed">{fullCustomerAddress}</div>
          {order.customerEmail && <div className="text-[11px] opacity-75">{order.customerEmail}</div>}
          <div className="text-[10.5px] pt-1 flex flex-wrap gap-3 opacity-85 font-semibold">
            <span>Mode: {order.paymentMethod} ({paymentMode})</span>
            <span>Status: {order.paymentStatus}</span>
          </div>
        </div>
      </div>
    );
  };

  const renderKpiSummaryBar = () => {
    if (theme.bodyArchitecture !== 'top-kpi-cards' && theme.bodyArchitecture !== 'gst-ledger') {
      return null;
    }
    return (
      <div
        className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]"
      >
        {[
          { k: 'Invoice No', v: invoiceNo },
          { k: 'Invoice Date', v: invoiceDate },
          { k: 'Due Date', v: dueDate },
          { k: 'Amount Due / Status', v: order.paymentStatus === 'Paid' ? 'PAID IN FULL' : `₹${computedGrandTotal.toLocaleString('en-IN')}` }
        ].map((box) => (
          <div
            key={box.k}
            className="px-3 py-2 border"
            style={{
              backgroundColor: theme.accentTint,
              borderColor: theme.borderColor,
              borderRadius: theme.borderRadius
            }}
          >
            <div className="text-[9.5px] uppercase font-bold opacity-65">{box.k}</div>
            <div className="font-extrabold mt-0.5 truncate tabular-nums">{box.v}</div>
          </div>
        ))}
      </div>
    );
  };

  const renderItemsTable = () => {
    const isBordered = theme.tableLayout === 'bordered' || theme.tableLayout === 'gst-detailed';
    const isCardRows = theme.tableLayout === 'card-rows';
    const isCleanHairline = theme.tableLayout === 'clean-hairline';

    return (
      <div
        className="overflow-x-auto"
        style={{
          border: isCardRows || isCleanHairline ? 'none' : `1px solid ${theme.borderColor}`,
          borderRadius: theme.borderRadius
        }}
      >
        <table className="w-full text-left border-collapse">
          <thead>
            <tr
              style={
                isCleanHairline
                  ? {
                      borderBottom: `2px solid ${theme.primaryColor}`,
                      color: theme.primaryColor,
                      backgroundColor: 'transparent'
                    }
                  : {
                      backgroundColor: theme.tableHeaderColor,
                      color: theme.tableHeaderTextColor
                    }
              }
              className="text-[10.5px] uppercase font-bold tracking-wide"
            >
              <th className="py-2.5 px-3 w-9">#</th>
              <th className="py-2.5 px-3">Description &amp; Customization</th>
              <th className="py-2.5 px-3 text-right">Qty</th>
              <th className="py-2.5 px-3 text-right">Unit Price</th>
              {showGst && theme.tableLayout === 'gst-detailed' && (
                <th className="py-2.5 px-3 text-right">Tax ({gstRate}%)</th>
              )}
              <th className="py-2.5 px-3 text-right">Line Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, idx) => {
              const lineSub = item.price * item.quantity;
              const lineTax = gstRate > 0 ? Math.round((lineSub * gstRate) / 100) : 0;
              const rowBg =
                theme.tableLayout === 'striped' && idx % 2 === 1
                  ? theme.accentTint
                  : isCardRows
                  ? theme.accentTint
                  : 'transparent';

              return (
                <tr
                  key={idx}
                  style={{
                    backgroundColor: rowBg,
                    borderBottom: `1px solid ${theme.borderColor}`,
                    borderLeft: isBordered ? `1px solid ${theme.borderColor}` : undefined,
                    borderRight: isBordered ? `1px solid ${theme.borderColor}` : undefined
                  }}
                >
                  <td className="py-2.5 px-3 font-bold opacity-65 tabular-nums">{idx + 1}</td>
                  <td className="py-2.5 px-3">
                    <div className="font-bold">{item.name}</div>
                    {(item.customization?.customText ||
                      item.customization?.selectedSize ||
                      item.customization?.selectedColor) && (
                      <div className="text-[10.5px] opacity-70 mt-0.5">
                        {item.customization?.customText && (
                          <span>Text: &ldquo;{item.customization.customText}&rdquo; </span>
                        )}
                        {item.customization?.selectedSize && (
                          <span>· Size: {item.customization.selectedSize} </span>
                        )}
                        {item.customization?.selectedColor && (
                          <span>· Color: {item.customization.selectedColor}</span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold tabular-nums">{item.quantity}</td>
                  <td className="py-2.5 px-3 text-right tabular-nums">
                    ₹{item.price.toLocaleString('en-IN')}
                  </td>
                  {showGst && theme.tableLayout === 'gst-detailed' && (
                    <td className="py-2.5 px-3 text-right tabular-nums text-[11px] opacity-85">
                      ₹{lineTax.toLocaleString('en-IN')}
                    </td>
                  )}
                  <td className="py-2.5 px-3 text-right font-extrabold tabular-nums">
                    ₹{lineSub.toLocaleString('en-IN')}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const renderBankAndUpiBlock = () => {
    const hasBank =
      theme.showBankDetails &&
      (settings.bankName || settings.bankAccountNumber || settings.bankIfsc);
    const hasUpi = theme.showUpiDetails && settings.upiId;
    const notesText = edits?.documentNotes ?? order.documentNotes;

    if (!hasBank && !hasUpi && !theme.showTerms && !notesText) return null;

    return (
      <div
        className={`grid gap-3 text-[11px] ${
          theme.paymentLayout === 'inline-strip'
            ? 'grid-cols-1'
            : hasBank && hasUpi
            ? 'grid-cols-1 sm:grid-cols-2'
            : 'grid-cols-1'
        }`}
      >
        {hasBank && (
          <div
            className="p-3 border space-y-0.5"
            style={{
              backgroundColor: theme.accentTint,
              borderColor: theme.borderColor,
              borderRadius: theme.borderRadius
            }}
          >
            <div
              className="text-[10px] font-black uppercase tracking-wider flex items-center gap-1"
              style={{ color: theme.primaryColor }}
            >
              <Building2 className="w-3 h-3" /> Bank Details
            </div>
            {settings.bankName && <div className="font-bold">{settings.bankName}</div>}
            {settings.bankAccountNumber && (
              <div className="font-mono text-[10.5px]">A/C: {settings.bankAccountNumber}</div>
            )}
            {settings.bankIfsc && (
              <div className="font-mono text-[10.5px]">IFSC: {settings.bankIfsc}</div>
            )}
          </div>
        )}

        {hasUpi && (
          <div
            className="p-3 border space-y-0.5"
            style={{
              backgroundColor: theme.accentTint,
              borderColor: theme.borderColor,
              borderRadius: theme.borderRadius
            }}
          >
            <div
              className="text-[10px] font-black uppercase tracking-wider flex items-center gap-1"
              style={{ color: theme.primaryColor }}
            >
              <QrCode className="w-3 h-3" /> UPI Payment Details
            </div>
            <div className="font-mono font-bold text-[11.5px]">{settings.upiId}</div>
            <div className="text-[10px] opacity-75">
              Pay instantly via GPay, PhonePe, or Paytm
            </div>
          </div>
        )}

        {(theme.showTerms && settings.invoiceTerms) || notesText ? (
          <div
            className="sm:col-span-2 p-3 border space-y-1"
            style={{
              borderColor: theme.borderColor,
              borderRadius: theme.borderRadius
            }}
          >
            {notesText && (
              <div>
                <span className="font-bold uppercase text-[10px]" style={{ color: theme.primaryColor }}>
                  Notes:{' '}
                </span>
                <span>{notesText}</span>
              </div>
            )}
            {theme.showTerms && settings.invoiceTerms && (
              <div>
                <div
                  className="text-[10px] font-black uppercase tracking-wider"
                  style={{ color: theme.primaryColor }}
                >
                  Terms &amp; Conditions
                </div>
                <p className="opacity-80 leading-relaxed whitespace-pre-line">
                  {settings.invoiceTerms}
                </p>
              </div>
            )}
          </div>
        ) : null}
      </div>
    );
  };

  const renderTotalsAndSignature = () => {
    const totalsCard = (
      <div
        className="w-full sm:w-72 border p-3.5 space-y-1.5 tabular-nums shrink-0"
        style={{
          backgroundColor: theme.accentTint,
          borderColor: theme.borderColor,
          borderRadius: theme.borderRadius
        }}
      >
        <div className="flex justify-between opacity-80">
          <span>Subtotal:</span>
          <span className="font-bold">₹{subtotalVal.toLocaleString('en-IN')}</span>
        </div>
        {discountVal > 0 && (
          <div className="flex justify-between text-emerald-700 font-semibold">
            <span>Discount:</span>
            <span>- ₹{discountVal.toLocaleString('en-IN')}</span>
          </div>
        )}
        {showGst && gstRate > 0 && (
          <>
            <div className="flex justify-between opacity-80 text-[11px]">
              <span>CGST ({gstRate / 2}%):</span>
              <span>₹{cgstAmount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between opacity-80 text-[11px]">
              <span>SGST ({gstRate / 2}%):</span>
              <span>₹{sgstAmount.toLocaleString('en-IN')}</span>
            </div>
          </>
        )}
        <div className="flex justify-between opacity-80">
          <span>Shipping Charges:</span>
          <span className="font-bold">
            {shippingVal > 0 ? `₹${shippingVal.toLocaleString('en-IN')}` : 'FREE'}
          </span>
        </div>
        <div
          className="flex justify-between border-t pt-2 text-[14px] font-black"
          style={{ borderColor: theme.primaryColor, color: theme.primaryColor }}
        >
          <span>Grand Total:</span>
          <span>₹{computedGrandTotal.toLocaleString('en-IN')}</span>
        </div>
      </div>
    );

    const sigAlignClass =
      theme.signaturePosition === 'center'
        ? 'justify-center text-center'
        : theme.signaturePosition === 'right'
        ? 'justify-end text-right'
        : 'justify-start text-left';

    const signatureBlock = (
      <div className={`flex items-end gap-4 ${sigAlignClass}`}>
        {settings.stampImage && (
          <img
            src={settings.stampImage}
            alt="Business Stamp"
            className="w-18 h-18 object-contain rounded border p-1 bg-white"
            style={{ borderColor: theme.borderColor }}
          />
        )}
        <div>
          {settings.signatureImage ? (
            <img
              src={settings.signatureImage}
              alt="Authorized Signature"
              className="h-11 w-34 object-contain mb-1"
            />
          ) : (
            <div className="h-9" />
          )}
          <div
            className="border-t pt-1 text-[10.5px] font-bold min-w-[170px]"
            style={{ borderColor: theme.borderColor }}
          >
            Authorized Signatory · {settings.ownerName}
          </div>
        </div>
      </div>
    );

    if (theme.signaturePosition === 'right') {
      return (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pt-2">
          {totalsCard}
          {signatureBlock}
        </div>
      );
    }

    return (
      <div className="flex flex-col-reverse sm:flex-row sm:items-end justify-between gap-5 pt-2">
        {signatureBlock}
        {totalsCard}
      </div>
    );
  };

  const renderFooter = () => {
    const hasSocial =
      theme.showSocialIcons &&
      (settings.socialInstagram || settings.socialFacebook || settings.socialYoutube);

    return (
      <div
        className={`px-5 py-3 border-t text-[10.5px] flex flex-col gap-1.5 ${
          theme.footerLayout === 'centered'
            ? 'text-center items-center'
            : theme.footerLayout === 'split-bars'
            ? 'sm:flex-row sm:items-center sm:justify-between'
            : 'text-center items-center'
        }`}
        style={{
          backgroundColor: theme.footerColor,
          color: theme.footerTextColor,
          borderColor: theme.borderColor
        }}
      >
        <div className="font-medium leading-relaxed">{settings.invoiceFooter}</div>
        {hasSocial && (
          <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold opacity-90">
            {settings.socialInstagram && (
              <span className="inline-flex items-center gap-1">
                <Instagram className="w-3 h-3" /> {settings.socialInstagram}
              </span>
            )}
            {settings.socialFacebook && (
              <span className="inline-flex items-center gap-1">
                <Facebook className="w-3 h-3" /> {settings.socialFacebook}
              </span>
            )}
            {settings.socialYoutube && (
              <span className="inline-flex items-center gap-1">
                <Youtube className="w-3 h-3" /> {settings.socialYoutube}
              </span>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-full overflow-hidden shadow-sm relative" style={paperStyle}>
      {/* Corner Ribbon Decorative Element */}
      {theme.headerStyle === 'corner-ribbon' && (
        <div
          className="absolute top-0 right-0 px-8 py-1 text-[9px] font-black uppercase tracking-widest text-white rotate-12 translate-x-4 -translate-y-0.5 shadow-xs pointer-events-none"
          style={{ backgroundColor: theme.primaryColor }}
        >
          {order.paymentStatus === 'Paid' ? 'PAID' : 'VERIFIED'}
        </div>
      )}

      {isSidebar ? (
        /* LEFT BRAND SIDEBAR ARCHITECTURE */
        <div className="grid grid-cols-1 md:grid-cols-12 min-h-[540px]">
          <div
            className="md:col-span-4 p-5 flex flex-col justify-between gap-5"
            style={{
              backgroundColor: theme.headerColor,
              color: theme.headerTextColor,
              borderRight: `2px solid ${theme.primaryColor}`
            }}
          >
            <div className="space-y-4">
              {renderLogoAndBrand(true)}
              <div className="pt-3 border-t border-current/15 space-y-1">
                <div className="text-[10px] font-black uppercase tracking-wider opacity-75">
                  Seller Address
                </div>
                <div className="text-[11px] opacity-90 leading-relaxed">
                  {settings.warehouseAddress}
                </div>
              </div>
              {settings.gstNumber && (
                <div className="text-[10.5px] font-mono font-bold">
                  GSTIN: {settings.gstNumber}
                </div>
              )}
              {theme.showUpiDetails && settings.upiId && (
                <div className="p-2.5 rounded-lg bg-black/10 text-[10.5px] space-y-0.5">
                  <div className="font-black uppercase text-[9px] opacity-75">UPI Pay ID</div>
                  <div className="font-mono font-bold break-all">{settings.upiId}</div>
                </div>
              )}
            </div>

            <div className="text-[10px] opacity-80 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Official KLASSY PRINT Document</span>
            </div>
          </div>

          <div className="md:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div
                className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b"
                style={{ borderColor: theme.borderColor }}
              >
                <div>
                  <div
                    className="text-[20px] font-black uppercase tracking-wider"
                    style={{ color: theme.primaryColor }}
                  >
                    {headingLabel}
                  </div>
                  <div className="font-mono text-[11px] font-bold mt-0.5">
                    {invoiceNo} · Order: {order.id}
                  </div>
                </div>
                <div className="text-right text-[11px]">
                  <div>
                    Invoice Date: <strong>{invoiceDate}</strong>
                  </div>
                  <div>
                    Due Date: <strong>{dueDate}</strong>
                  </div>
                </div>
              </div>

              {renderPartySection()}
              {renderItemsTable()}
              {renderBankAndUpiBlock()}
              {renderTotalsAndSignature()}
            </div>
          </div>
        </div>
      ) : (
        /* TOP / SPLIT / CREST ARCHITECTURES */
        <>
          <div
            className={`p-5 sm:p-6 flex flex-col gap-4 ${
              theme.headerPosition === 'centered'
                ? 'items-center text-center'
                : 'sm:flex-row sm:items-center sm:justify-between'
            }`}
            style={getHeaderStyleObj()}
          >
            {theme.titlePosition === 'left' && theme.headerPosition !== 'centered' ? (
              <>
                {renderTitleMeta()}
                {renderLogoAndBrand()}
              </>
            ) : (
              <>
                {renderLogoAndBrand()}
                {renderTitleMeta()}
              </>
            )}
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            {renderKpiSummaryBar()}
            {renderPartySection()}
            {renderItemsTable()}
            {renderBankAndUpiBlock()}
            {renderTotalsAndSignature()}
          </div>
        </>
      )}

      {renderFooter()}
    </div>
  );
};

/* =========================================================================
   FAST MINIATURE LIVE THUMBNAIL FOR THE 125+ THEME GALLERY CARDS
   ========================================================================= */
export const InvoiceThemeThumbnail: React.FC<{
  theme: InvoiceThemeConfig;
  businessName?: string;
}> = ({ theme, businessName = 'KLASSY PRINT' }) => {
  const isSidebar = theme.bodyArchitecture === 'left-brand-sidebar';
  const isCentered = theme.headerPosition === 'centered';
  const isGradient = theme.headerStyle === 'gradient-banner';

  return (
    <div
      className="w-full aspect-[4/3] overflow-hidden border relative select-none flex flex-col justify-between p-2 text-[6px]"
      style={{
        backgroundColor: theme.backgroundColor,
        color: theme.textColor,
        borderColor: theme.borderColor,
        borderStyle: theme.borderStyle,
        borderRadius: '8px',
        fontFamily: FONT_STACK[theme.fontFamily] || 'sans-serif'
      }}
    >
      {isSidebar ? (
        <div className="flex h-full gap-1.5">
          <div
            className="w-1/3 rounded-xs p-1.5 flex flex-col justify-between"
            style={{ backgroundColor: theme.headerColor, color: theme.headerTextColor }}
          >
            <div>
              <div className="w-3.5 h-3.5 rounded-xs bg-white/90 mb-1" />
              <div className="font-black text-[6.5px] leading-tight truncate">{businessName}</div>
            </div>
            <div className="space-y-0.5 opacity-75">
              <div className="h-0.5 bg-current w-4/5" />
              <div className="h-0.5 bg-current w-3/5" />
            </div>
          </div>
          <div className="flex-1 flex flex-col justify-between py-0.5">
            <div className="flex justify-between items-center border-b pb-1" style={{ borderColor: theme.borderColor }}>
              <span className="font-black text-[7px]" style={{ color: theme.primaryColor }}>
                INVOICE
              </span>
              <span className="font-mono text-[5.5px] opacity-70">#INV-802</span>
            </div>
            <div className="space-y-1 my-auto">
              <div
                className="h-2 rounded-xs px-1 flex items-center justify-between text-[5px] font-bold"
                style={{ backgroundColor: theme.tableHeaderColor, color: theme.tableHeaderTextColor }}
              >
                <span>ITEM</span>
                <span>TOTAL</span>
              </div>
              <div className="h-1.5 rounded-xs" style={{ backgroundColor: theme.accentTint }} />
              <div className="h-1.5 rounded-xs bg-slate-100/80" />
              <div className="h-1.5 rounded-xs" style={{ backgroundColor: theme.accentTint }} />
            </div>
            <div className="flex justify-end">
              <div
                className="px-1.5 py-0.5 rounded-xs font-black text-[5.5px]"
                style={{ backgroundColor: theme.accentTint, color: theme.primaryColor }}
              >
                ₹1,299
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Mini Header */}
          <div
            className={`px-2 py-1.5 rounded-xs flex ${
              isCentered ? 'flex-col items-center text-center gap-0.5' : 'items-center justify-between'
            }`}
            style={{
              background: isGradient
                ? `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})`
                : theme.headerColor,
              color: isGradient ? '#FFFFFF' : theme.headerTextColor,
              borderTop:
                theme.headerStyle === 'top-accent-bar' ? `3px solid ${theme.primaryColor}` : undefined,
              borderBottom: `1px solid ${theme.borderColor}`
            }}
          >
            <div className="flex items-center gap-1 min-w-0">
              {theme.logoPosition !== 'hidden' && (
                <div
                  className="w-3 h-3 rounded-xs shrink-0"
                  style={{ backgroundColor: theme.primaryColor }}
                />
              )}
              <span className="font-black text-[7px] truncate uppercase">{businessName}</span>
            </div>
            <span className="font-black tracking-wider text-[6px] uppercase">
              {theme.invoiceHeadingText || 'INVOICE'}
            </span>
          </div>

          {/* Mini Customer Split */}
          <div className="grid grid-cols-2 gap-1 my-1">
            <div
              className="p-1 rounded-xs border space-y-0.5"
              style={{ backgroundColor: theme.accentTint, borderColor: theme.borderColor }}
            >
              <div className="h-1 w-2/3 rounded-full" style={{ backgroundColor: theme.primaryColor }} />
              <div className="h-1 w-full rounded-full bg-slate-300/70" />
            </div>
            <div
              className="p-1 rounded-xs border space-y-0.5"
              style={{ borderColor: theme.borderColor }}
            >
              <div className="h-1 w-1/2 rounded-full" style={{ backgroundColor: theme.secondaryColor }} />
              <div className="h-1 w-5/6 rounded-full bg-slate-300/70" />
            </div>
          </div>

          {/* Mini Table */}
          <div className="space-y-0.5 flex-1">
            <div
              className="h-2.5 px-1.5 flex items-center justify-between rounded-xs text-[5px] font-bold"
              style={{
                backgroundColor:
                  theme.tableLayout === 'clean-hairline' ? 'transparent' : theme.tableHeaderColor,
                color:
                  theme.tableLayout === 'clean-hairline' ? theme.primaryColor : theme.tableHeaderTextColor,
                borderBottom:
                  theme.tableLayout === 'clean-hairline'
                    ? `1px solid ${theme.primaryColor}`
                    : undefined
              }}
            >
              <span>DESCRIPTION</span>
              <span>QTY · AMT</span>
            </div>
            <div
              className="h-2 rounded-xs px-1 flex items-center justify-between"
              style={{ backgroundColor: theme.tableLayout === 'card-rows' ? theme.accentTint : 'transparent' }}
            >
              <span className="h-1 w-1/2 bg-slate-300 rounded-full" />
              <span className="h-1 w-4 bg-slate-400 rounded-full" />
            </div>
            <div
              className="h-2 rounded-xs px-1 flex items-center justify-between"
              style={{ backgroundColor: theme.accentTint }}
            >
              <span className="h-1 w-2/5 bg-slate-300 rounded-full" />
              <span className="h-1 w-4 bg-slate-400 rounded-full" />
            </div>
          </div>

          {/* Mini Footer */}
          <div
            className="px-1.5 py-1 rounded-xs flex items-center justify-between text-[5.5px] font-bold mt-1"
            style={{ backgroundColor: theme.footerColor, color: theme.footerTextColor }}
          >
            <span>{theme.orientation === 'landscape' ? 'LANDSCAPE A4' : 'PORTRAIT A4'}</span>
            <span style={{ color: theme.primaryColor }}>GRAND TOTAL</span>
          </div>
        </>
      )}
    </div>
  );
};
