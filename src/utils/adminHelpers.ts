import { Order, Product, CustomerRecord } from '../types';

export type DateRangePreset = 'today' | '7d' | 'month' | 'year' | 'all';

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${safe.toLocaleString('en-IN')}`;
}

export function formatShortINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (safe >= 10000000) return `₹${(safe / 10000000).toFixed(1)}Cr`;
  if (safe >= 100000) return `₹${(safe / 100000).toFixed(1)}L`;
  if (safe >= 1000) return `₹${(safe / 1000).toFixed(1)}K`;
  return `₹${Math.round(safe)}`;
}

export function getOrderTimestampMs(order: Order): number {
  if (order.createdAtMs && order.createdAtMs > 0) return order.createdAtMs;
  const parsed = Date.parse(order.date);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function isSameLocalDay(ms: number, refDate: Date): boolean {
  if (!ms) return false;
  const d = new Date(ms);
  return (
    d.getFullYear() === refDate.getFullYear() &&
    d.getMonth() === refDate.getMonth() &&
    d.getDate() === refDate.getDate()
  );
}

export function filterOrdersByRange(orders: Order[], range: DateRangePreset): Order[] {
  if (range === 'all') return orders;
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  return orders.filter((order) => {
    const ms = getOrderTimestampMs(order);
    if (!ms) return range === 'year';
    if (range === 'today') return isSameLocalDay(ms, now);
    if (range === '7d') return ms >= startOfToday - 6 * 86400000;
    if (range === 'month') {
      const d = new Date(ms);
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    }
    if (range === 'year') {
      return new Date(ms).getFullYear() === now.getFullYear();
    }
    return true;
  });
}

export function computeOrderProfit(order: Order, productMap: Map<string, Product>): number {
  if (order.status === 'Cancelled' || order.status === 'Returned') return 0;
  let itemProfit = 0;
  for (const item of order.items) {
    const prod = productMap.get(item.productId);
    const unitCost = prod?.costPrice ?? 0;
    itemProfit += (item.price - unitCost) * item.quantity;
  }
  return Math.max(0, Math.round(itemProfit - (order.discount || 0)));
}

export function compressImageFile(
  file: File,
  maxDim = 820,
  quality = 0.78,
  maxChars = 220000
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file from device.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () =>
        reject(new Error('Unsupported or corrupted image format. Please use JPG, PNG, or WebP.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }

        const renderAt = (w: number, h: number, q: number): string => {
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) return String(reader.result || '');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          return canvas.toDataURL('image/jpeg', q);
        };

        let output = renderAt(width, height, quality);
        let qStep = quality - 0.14;
        while (output.length > maxChars && qStep >= 0.35) {
          output = renderAt(width, height, qStep);
          qStep -= 0.14;
        }
        if (output.length > maxChars) {
          output = renderAt(Math.round(width * 0.7), Math.round(height * 0.7), 0.5);
        }
        resolve(output);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return res.blob();
}

export interface AggregatedCustomer {
  mobile: string;
  name: string;
  email?: string;
  city: string;
  totalOrders: number;
  totalSpent: number;
  pendingBalance: number;
  lastOrderDate: string;
  orders: Order[];
}

export function aggregateCustomers(
  orders: Order[],
  cloudCustomers: CustomerRecord[]
): AggregatedCustomer[] {
  const map = new Map<string, AggregatedCustomer>();

  for (const rec of cloudCustomers) {
    const mobile = rec.mobile.replace(/\D/g, '') || rec.mobile;
    if (!mobile) continue;
    const existing = map.get(mobile);
    if (!existing) {
      map.set(mobile, {
        mobile,
        name: rec.name || 'Customer',
        email: rec.email,
        city: rec.city || 'Rajpur, Rohtas',
        totalOrders: 0,
        totalSpent: 0,
        pendingBalance: 0,
        lastOrderDate: rec.createdAtMs
          ? new Date(rec.createdAtMs).toISOString().split('T')[0]
          : '—',
        orders: []
      });
    } else if (!existing.email && rec.email) {
      existing.email = rec.email;
    }
  }

  for (const order of orders) {
    const mobile = order.customerMobile.replace(/\D/g, '') || order.customerMobile;
    if (!mobile) continue;
    const existing = map.get(mobile);
    const cityStr = `${order.shippingAddress?.villageTown || ''}${
      order.shippingAddress?.district ? `, ${order.shippingAddress.district}` : ''
    }`.trim();
    const isCancelled = order.status === 'Cancelled' || order.status === 'Returned';
    const isPendingPay = !isCancelled && order.paymentStatus === 'Pending';

    if (!existing) {
      map.set(mobile, {
        mobile,
        name: order.customerName || 'Customer',
        email: order.customerEmail,
        city: cityStr || 'Rajpur, Rohtas',
        totalOrders: 1,
        totalSpent: isCancelled ? 0 : order.total,
        pendingBalance: isPendingPay ? order.total : 0,
        lastOrderDate: order.date,
        orders: [order]
      });
    } else {
      existing.totalOrders += 1;
      if (!isCancelled) existing.totalSpent += order.total;
      if (isPendingPay) existing.pendingBalance += order.total;
      if (order.date > existing.lastOrderDate || existing.lastOrderDate === '—') {
        existing.lastOrderDate = order.date;
      }
      if (order.customerName && existing.name.startsWith('Customer ')) {
        existing.name = order.customerName;
      }
      if (cityStr) existing.city = cityStr;
      if (!existing.email && order.customerEmail) existing.email = order.customerEmail;
      existing.orders.push(order);
    }
  }

  return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
}

export function downloadCsvFile(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escape = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
