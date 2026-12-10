import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Layers,
  Boxes,
  ShoppingBag,
  Users,
  CreditCard,
  Truck,
  Tag,
  Star,
  BarChart3,
  Globe,
  UserCheck,
  Settings,
  LogOut,
  Menu,
  X,
  Search,
  Calendar,
  Bell,
  ExternalLink,
  ChevronDown,
  TrendingUp,
  IndianRupee,
  AlertTriangle,
  Wallet,
  Smartphone,
  Banknote,
  RefreshCcw,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Printer,
  Clock,
  FileText,
  Sliders,
  Palette
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import { STORE_INFO } from '../../data/mockData';
import { AdminAuthGate } from './AdminAuthGate';
import { AdminAccountSettings } from './AdminAccountSettings';
import {
  CategoryDonutChart,
  CategorySlice,
  MonthlyProfitBarChart,
  SalesOverviewChart,
  SalesSeriesPoint,
  SparklineSvg
} from './AdminCharts';
import {
  AdminCategoriesView,
  AdminInventoryView,
  AdminProductEditorView,
  AdminProductsView
} from './AdminProductViews';
import {
  AdminCustomersView,
  AdminOrdersView,
  AdminPaymentsView,
  AdminShippingView
} from './AdminSalesViews';
import {
  AdminCouponsView,
  AdminReportsView,
  AdminReviewsView,
  AdminSettingsView,
  AdminWebsiteView
} from './AdminGrowthViews';
import {
  AdminInvoicesView,
  AdminShippingInvoiceSettingsView
} from './AdminDocumentsViews';
import { AdminThemeStudioView } from './AdminThemeStudioView';
import { AdminFestivalView } from './AdminFestivalView';
import {
  DateRangePreset,
  aggregateCustomers,
  computeOrderProfit,
  filterOrdersByRange,
  formatINR,
  getOrderTimestampMs,
  isSameLocalDay
} from '../../utils/adminHelpers';

type SidebarSection =
  | 'dashboard'
  | 'products'
  | 'add-product'
  | 'categories'
  | 'inventory'
  | 'orders'
  | 'invoices'
  | 'invoice-studio'
  | 'festival-theme'
  | 'customers'
  | 'payments'
  | 'shipping'
  | 'coupons'
  | 'reviews'
  | 'reports'
  | 'website'
  | 'profile'
  | 'invoice-settings'
  | 'settings';

const CATEGORY_COLORS = [
  '#F59E0B',
  '#2563EB',
  '#10B981',
  '#8B5CF6',
  '#EC4899',
  '#06B6D4',
  '#F97316',
  '#14B8A6'
];

export const AdminDashboardPage: React.FC = () => {
  const {
    products,
    categories,
    orders,
    cloudCustomers,
    adminActivities,
    storeSettings,
    allInvoiceThemes,
    isFestivalThemeActive,
    isAuthReady,
    isCloudAdminReady,
    isCompletingAdminRecovery,
    disconnectAdminCloudSync,
    setActiveTab,
    addToast
  } = useApp();

  const [activeSection, setActiveSection] = useState<SidebarSection>('dashboard');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Header Controls
  const [globalSearch, setGlobalSearch] = useState('');
  const [dateRange, setDateRange] = useState<DateRangePreset>('month');
  const [chartPeriod, setChartPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('daily');
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  // Computed Real Metrics (must sit above early return or use safe defaults; hooks are always top-level)
  const productMap = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const allCustomers = useMemo(
    () => aggregateCustomers(orders, cloudCustomers),
    [orders, cloudCustomers]
  );

  const dashboardStats = useMemo(() => {
    const now = new Date();
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const nonCancelled = orders.filter((o) => o.status !== 'Cancelled' && o.status !== 'Returned');

    const todayOrders = nonCancelled.filter((o) => isSameLocalDay(getOrderTimestampMs(o), now));
    const yesterdayOrders = nonCancelled.filter((o) =>
      isSameLocalDay(getOrderTimestampMs(o), yesterday)
    );
    const monthOrders = nonCancelled.filter((o) => {
      const d = new Date(getOrderTimestampMs(o));
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    });
    const lastMonthOrders = nonCancelled.filter((o) => {
      const d = new Date(getOrderTimestampMs(o));
      return d.getFullYear() === prevMonthDate.getFullYear() && d.getMonth() === prevMonthDate.getMonth();
    });

    const todaySales = todayOrders.reduce((s, o) => s + o.total, 0);
    const yesterdaySales = yesterdayOrders.reduce((s, o) => s + o.total, 0);
    const todayProfit = todayOrders.reduce((s, o) => s + computeOrderProfit(o, productMap), 0);

    const monthSales = monthOrders.reduce((s, o) => s + o.total, 0);
    const lastMonthSales = lastMonthOrders.reduce((s, o) => s + o.total, 0);

    const outstandingOrders = nonCancelled.filter((o) => o.paymentStatus === 'Pending');
    const outstandingAmount = outstandingOrders.reduce((s, o) => s + o.total, 0);

    const pctDiff = (curr: number, prev: number) => {
      if (prev === 0) return curr > 0 ? '+100%' : '0%';
      const delta = Math.round(((curr - prev) / prev) * 100);
      return `${delta >= 0 ? '+' : ''}${delta}%`;
    };

    // 7-day sparklines from real orders
    const dailySales7: number[] = [];
    const dailyProfit7: number[] = [];
    for (let i = 6; i >= 0; i--) {
      const dayRef = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const dayOrds = nonCancelled.filter((o) => isSameLocalDay(getOrderTimestampMs(o), dayRef));
      dailySales7.push(dayOrds.reduce((s, o) => s + o.total, 0));
      dailyProfit7.push(dayOrds.reduce((s, o) => s + computeOrderProfit(o, productMap), 0));
    }

    const totalSalesAllTime = nonCancelled.reduce((s, o) => s + o.total, 0);
    const pendingNewOrdersCount = orders.filter(
      (o) => o.status === 'Pending' || o.status === 'Order Placed'
    ).length;
    const deliveredOrdersCount = orders.filter((o) => o.status === 'Delivered').length;
    const cancelledOrdersCount = orders.filter(
      (o) => o.status === 'Cancelled' || o.status === 'Returned'
    ).length;

    return {
      todaySales,
      todayOrderCount: todayOrders.length,
      todayVsYesterday: pctDiff(todaySales, yesterdaySales),
      monthSales,
      monthOrderCount: monthOrders.length,
      monthVsLast: pctDiff(monthSales, lastMonthSales),
      todayProfit,
      totalSalesAllTime,
      totalOrders: orders.length,
      pendingNewOrdersCount,
      deliveredOrdersCount,
      cancelledOrdersCount,
      totalProducts: products.length,
      activeProducts: products.filter((p) => (p.status || 'Active') === 'Active').length,
      totalCustomers: allCustomers.length,
      outstandingAmount,
      outstandingCount: outstandingOrders.length,
      dailySales7,
      dailyProfit7
    };
  }, [orders, products, allCustomers, productMap]);

  // Scoped Orders for Charts/Collection Summary
  const scopedOrders = useMemo(
    () => filterOrdersByRange(orders, dateRange),
    [orders, dateRange]
  );

  // Sales Overview Series
  const salesOverviewSeries: SalesSeriesPoint[] = useMemo(() => {
    const now = new Date();
    const validOrders = orders.filter((o) => o.status !== 'Cancelled' && o.status !== 'Returned');

    if (chartPeriod === 'daily') {
      const pts: SalesSeriesPoint[] = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
        const dayOrds = validOrders.filter((o) => isSameLocalDay(getOrderTimestampMs(o), d));
        pts.push({
          label,
          sales: dayOrds.reduce((s, o) => s + o.total, 0),
          profit: dayOrds.reduce((s, o) => s + computeOrderProfit(o, productMap), 0)
        });
      }
      return pts;
    }

    if (chartPeriod === 'weekly') {
      const pts: SalesSeriesPoint[] = [];
      for (let w = 3; w >= 0; w--) {
        const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() - w * 7).getTime() + 86399999;
        const start = end - 7 * 86400000;
        const wOrds = validOrders.filter((o) => {
          const ms = getOrderTimestampMs(o);
          return ms >= start && ms <= end;
        });
        pts.push({
          label: `Week ${4 - w}`,
          sales: wOrds.reduce((s, o) => s + o.total, 0),
          profit: wOrds.reduce((s, o) => s + computeOrderProfit(o, productMap), 0)
        });
      }
      return pts;
    }

    if (chartPeriod === 'monthly') {
      const pts: SalesSeriesPoint[] = [];
      for (let m = 5; m >= 0; m--) {
        const ref = new Date(now.getFullYear(), now.getMonth() - m, 1);
        const mOrds = validOrders.filter((o) => {
          const d = new Date(getOrderTimestampMs(o));
          return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth();
        });
        pts.push({
          label: ref.toLocaleDateString('en-IN', { month: 'short' }),
          sales: mOrds.reduce((s, o) => s + o.total, 0),
          profit: mOrds.reduce((s, o) => s + computeOrderProfit(o, productMap), 0)
        });
      }
      return pts;
    }

    // Yearly
    const years = [now.getFullYear() - 2, now.getFullYear() - 1, now.getFullYear()];
    return years.map((yr) => {
      const yOrds = validOrders.filter((o) => new Date(getOrderTimestampMs(o)).getFullYear() === yr);
      return {
        label: String(yr),
        sales: yOrds.reduce((s, o) => s + o.total, 0),
        profit: yOrds.reduce((s, o) => s + computeOrderProfit(o, productMap), 0)
      };
    });
  }, [orders, chartPeriod, productMap]);

  // Sales by Category Donut Data
  const categoryDonutData = useMemo(() => {
    const valid = scopedOrders.filter((o) => o.status !== 'Cancelled' && o.status !== 'Returned');
    const catRevenueMap = new Map<string, number>();

    for (const o of valid) {
      for (const item of o.items) {
        const matched = productMap.get(item.productId);
        const catName = matched?.categoryName || 'Personalized Gifts';
        catRevenueMap.set(catName, (catRevenueMap.get(catName) || 0) + item.price * item.quantity);
      }
    }

    const total = Array.from(catRevenueMap.values()).reduce((s, v) => s + v, 0);
    const defaultCats = categories.slice(0, 8).map((c) => c.name);
    const allNames = Array.from(new Set([...catRevenueMap.keys(), ...defaultCats])).slice(0, 8);

    const slices: CategorySlice[] = allNames.map((name, idx) => {
      const amount = catRevenueMap.get(name) || 0;
      return {
        name,
        amount,
        percent: total > 0 ? Math.round((amount / total) * 100) : 0,
        color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length]
      };
    });

    slices.sort((a, b) => b.amount - a.amount);
    return { slices, total };
  }, [scopedOrders, categories, productMap]);

  // Monthly Profit Bar Trend (7 months)
  const monthlyProfitSeries = useMemo(() => {
    const now = new Date();
    const valid = orders.filter((o) => o.status !== 'Cancelled' && o.status !== 'Returned');
    const out: { label: string; profit: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const ref = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mOrds = valid.filter((o) => {
        const d = new Date(getOrderTimestampMs(o));
        return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth();
      });
      out.push({
        label: ref.toLocaleDateString('en-IN', { month: 'short' }),
        profit: mOrds.reduce((s, o) => s + computeOrderProfit(o, productMap), 0)
      });
    }
    return out;
  }, [orders, productMap]);

  // Top 5 Best Selling Products
  const topSellingProducts = useMemo(() => {
    const valid = scopedOrders.filter((o) => o.status !== 'Cancelled' && o.status !== 'Returned');
    const agg = new Map<string, { name: string; qty: number; sales: number }>();
    for (const o of valid) {
      for (const item of o.items) {
        const cur = agg.get(item.productId) || { name: item.name, qty: 0, sales: 0 };
        cur.qty += item.quantity;
        cur.sales += item.price * item.quantity;
        agg.set(item.productId, cur);
      }
    }
    return Array.from(agg.entries())
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5);
  }, [scopedOrders]);

  // Stock & Low Stock
  const lowStockProducts = useMemo(() => {
    return products
      .filter((p) => {
        const th = p.lowStockThreshold ?? storeSettings.lowStockThreshold ?? 10;
        return p.stock <= th;
      })
      .sort((a, b) => a.stock - b.stock);
  }, [products, storeSettings.lowStockThreshold]);

  // Collection Summary (Scoped)
  const collectionSummary = useMemo(() => {
    const nonCancelled = scopedOrders.filter((o) => o.status !== 'Cancelled');
    const cod = nonCancelled
      .filter((o) => o.paymentMethod === 'COD')
      .reduce((s, o) => s + o.total, 0);
    const upi = nonCancelled
      .filter((o) => o.paymentMethod === 'UPI')
      .reduce((s, o) => s + o.total, 0);
    const online = nonCancelled
      .filter((o) => o.paymentMethod === 'Online Payment')
      .reduce((s, o) => s + o.total, 0);
    const pending = nonCancelled
      .filter((o) => o.paymentStatus === 'Pending')
      .reduce((s, o) => s + o.total, 0);
    const refunded = scopedOrders
      .filter((o) => o.paymentStatus === 'Refunded')
      .reduce((s, o) => s + o.total, 0);
    const paid = nonCancelled
      .filter((o) => o.paymentStatus === 'Paid')
      .reduce((s, o) => s + o.total, 0);
    const methodSum = Math.max(cod + upi + online, 1);

    return {
      cod,
      upi,
      online,
      pending,
      refunded,
      paid,
      codPct: cod > 0 ? Math.round((cod / methodSum) * 100) : 0,
      upiPct: upi > 0 ? Math.round((upi / methodSum) * 100) : 0,
      onlinePct: online > 0 ? Math.round((online / methodSum) * 100) : 0
    };
  }, [scopedOrders]);

  // Website Performance Metrics (Real views, orders, top categories, new customers)
  const websitePerf = useMemo(() => {
    const totalViews = products.reduce((s, p) => s + (p.viewCount ?? 0), 0);
    const catViewsMap = new Map<string, number>();
    for (const p of products) {
      catViewsMap.set(
        p.categoryName,
        (catViewsMap.get(p.categoryName) || 0) + (p.viewCount ?? 0)
      );
    }
    const topCategoryEntry = Array.from(catViewsMap.entries()).sort((a, b) => b[1] - a[1])[0];
    const completedOrders = orders.filter((o) => o.status === 'Delivered').length;
    const convRate =
      totalViews > 0 ? Math.min(100, Math.round((orders.length / totalViews) * 100)) : 0;

    return {
      totalOrders: orders.length,
      totalViews,
      topViewedCategory: topCategoryEntry ? `${topCategoryEntry[0]} (${topCategoryEntry[1]})` : 'No views yet',
      newCustomers: allCustomers.length,
      completedOrders,
      convRate
    };
  }, [products, orders, allCustomers]);

  // Security Gate
  if (!isAuthReady || !isCloudAdminReady || isCompletingAdminRecovery) {
    return <AdminAuthGate />;
  }

  const pendingOrdersCount = orders.filter(
    (o) => o.status !== 'Delivered' && o.status !== 'Cancelled' && o.status !== 'Returned'
  ).length;
  const totalAlerts = pendingOrdersCount + lowStockProducts.length;

  const menuItems: {
    id: SidebarSection | 'logout';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number | string;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package, badge: products.length },
    { id: 'add-product', label: 'Add New Product', icon: PlusCircle },
    { id: 'categories', label: 'Categories', icon: Layers },
    { id: 'inventory', label: 'Inventory / Stock', icon: Boxes, badge: lowStockProducts.length || undefined },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: pendingOrdersCount || undefined },
    { id: 'invoices', label: 'Invoices & Labels', icon: FileText, badge: orders.length || undefined },
    { id: 'invoice-studio', label: 'Invoice Theme Studio', icon: Palette, badge: allInvoiceThemes.length },
    { id: 'festival-theme', label: 'Festival Theme Manager', icon: Sparkles, badge: isFestivalThemeActive ? 'LIVE' : undefined },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'shipping', label: 'Shipping & Delivery', icon: Truck },
    { id: 'invoice-settings', label: 'Shipping & Invoice Settings', icon: Sliders },
    { id: 'coupons', label: 'Offers & Coupons', icon: Tag },
    { id: 'reviews', label: 'Reviews & Ratings', icon: Star },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'website', label: 'Website Management', icon: Globe },
    { id: 'profile', label: 'Admin Profile', icon: UserCheck },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'logout', label: 'Logout', icon: LogOut }
  ];

  const handleNavSelect = (id: SidebarSection | 'logout') => {
    setIsMobileSidebarOpen(false);
    if (id === 'logout') {
      void disconnectAdminCloudSync();
      return;
    }
    if (id === 'add-product') {
      setEditingProduct(null);
    }
    setActiveSection(id);
  };

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearch.trim().toLowerCase();
    if (!q) return;
    if (q.startsWith('kyg-') || q.startsWith('kp-') || orders.some((o) => o.id.toLowerCase().includes(q) || o.customerMobile.includes(q))) {
      setActiveSection('orders');
      addToast(`Showing matching orders for "${globalSearch}"`, 'info');
    } else {
      setActiveSection('products');
      addToast(`Showing matching products for "${globalSearch}"`, 'info');
    }
  };

  const dateRangeLabel: Record<DateRangePreset, string> = {
    today: 'Today',
    '7d': 'Last 7 Days',
    month: 'This Month',
    year: 'This Year',
    all: 'All Time'
  };

  const totalStockUnits = products.reduce((s, p) => s + p.stock, 0);
  const totalInventoryVal = products.reduce((s, p) => s + p.stock * (p.costPrice ?? p.price), 0);

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900 flex flex-col font-sans">
      {/* ===================================================================
          TOP DARK NAVY EXECUTIVE HEADER BAR
          =================================================================== */}
      <header className="sticky top-0 z-40 h-16 bg-[#0B1739] text-white border-b border-white/10 shadow-md px-3 sm:px-5 flex items-center justify-between gap-3">
        {/* Left: Brand + Hamburger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setIsMobileSidebarOpen((v) => !v);
              } else {
                setIsSidebarCollapsed((v) => !v);
              }
            }}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Toggle Sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('dashboard')}
            className="flex items-center gap-2.5 text-left"
          >
            <img
              src={storeSettings.businessLogo || STORE_INFO.logo}
              alt={storeSettings.businessName || STORE_INFO.name}
              className="w-9 h-9 rounded-xl bg-white object-contain p-0.5 shadow-sm shrink-0"
            />
            <div className="hidden sm:block leading-tight">
              <div className="font-extrabold text-sm sm:text-base tracking-tight text-white">
                {storeSettings.businessName || 'Klassy Print'} Admin
              </div>
              <div className="text-[10px] font-medium text-amber-300/90">
                Custom Printing &amp; Gifts Hub
              </div>
            </div>
          </button>
        </div>

        {/* Center: Pill Search Bar */}
        <form
          onSubmit={handleGlobalSearchSubmit}
          className="hidden md:flex flex-1 max-w-md items-center bg-white rounded-full px-3.5 py-1.5 text-slate-900 shadow-xs"
        >
          <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search products, orders, SKUs, customers..."
            className="w-full text-xs bg-transparent outline-hidden placeholder:text-slate-400"
          />
          {globalSearch && (
            <button
              type="button"
              onClick={() => setGlobalSearch('')}
              className="text-slate-400 hover:text-slate-700 mr-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="submit"
            className="text-slate-500 hover:text-[#2563EB] pl-1"
            aria-label="Run search"
          >
            <Search className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Date Range Selector Pill */}
          <div className="hidden sm:flex items-center gap-1.5 bg-white text-slate-800 rounded-full px-3 py-1.5 text-xs font-bold shadow-xs">
            <Calendar className="w-3.5 h-3.5 text-[#2563EB]" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as DateRangePreset)}
              className="bg-transparent outline-hidden cursor-pointer pr-1 font-bold text-slate-800"
              aria-label="Date range filter"
            >
              {Object.entries(dateRangeLabel).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Alerts Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsNotifOpen((v) => !v);
                setIsProfileMenuOpen(false);
              }}
              className="relative p-2 rounded-full hover:bg-white/10 text-slate-200 hover:text-white transition-colors"
              aria-label="Alerts"
            >
              <Bell className="w-5 h-5" />
              {totalAlerts > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center tabular-nums">
                  {totalAlerts}
                </span>
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-xl p-3 space-y-2 z-50 text-xs">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                  <span className="font-extrabold text-slate-900">Store Alerts</span>
                  <button type="button" onClick={() => setIsNotifOpen(false)}>
                    <X className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSection('orders');
                    setIsNotifOpen(false);
                  }}
                  className="w-full p-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-left flex items-center justify-between"
                >
                  <span className="font-bold text-slate-800">Active Pending Orders</span>
                  <span className="font-black text-[#2563EB] tabular-nums">{pendingOrdersCount}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSection('inventory');
                    setIsNotifOpen(false);
                  }}
                  className="w-full p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-left flex items-center justify-between"
                >
                  <span className="font-bold text-slate-800">Low / Out-of-Stock Items</span>
                  <span className="font-black text-rose-600 tabular-nums">
                    {lowStockProducts.length}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Settings Gear */}
          <button
            type="button"
            onClick={() => setActiveSection('settings')}
            className="hidden sm:flex p-2 rounded-full hover:bg-white/10 text-slate-200 hover:text-white transition-colors"
            title="Store Settings"
          >
            <Settings className="w-5 h-5" />
          </button>

          {/* Storefront Button */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold text-sky-200 whitespace-nowrap transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Storefront</span>
          </button>

          {/* Admin Profile Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsProfileMenuOpen((v) => !v);
                setIsNotifOpen(false);
              }}
              className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-full hover:bg-white/10 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-white font-black text-xs flex items-center justify-center">
                KG
              </div>
              <div className="hidden lg:block text-left leading-tight">
                <div className="text-xs font-bold text-white">
                  {storeSettings.ownerName || STORE_INFO.owner}
                </div>
                <div className="text-[10px] text-emerald-300 font-medium">Rajpur, Rohtas Hub</div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-300 hidden lg:block" />
            </button>

            {isProfileMenuOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-xl p-2 space-y-1 z-50 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setActiveSection('profile');
                    setIsProfileMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 text-left font-bold flex items-center gap-2"
                >
                  <UserCheck className="w-4 h-4 text-[#2563EB]" /> Admin Profile &amp; Password
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('home');
                    setIsProfileMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 text-left font-bold flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4 text-slate-500" /> View Customer Store
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileMenuOpen(false);
                    void disconnectAdminCloudSync();
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-rose-50 text-rose-600 text-left font-bold flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" /> Logout Session
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ===================================================================
          BODY SHELL: DARK NAVY SIDEBAR + LIGHT CONTENT CANVAS
          =================================================================== */}
      <div className="flex-1 flex relative">
        {/* Mobile Sidebar Backdrop */}
        {isMobileSidebarOpen && (
          <div
            onClick={() => setIsMobileSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-slate-900/60 lg:hidden"
          />
        )}

        {/* Dark Navy Sidebar */}
        <aside
          className={`fixed lg:sticky top-16 left-0 z-40 h-[calc(100vh-4rem)] bg-[#0B1739] text-slate-300 flex flex-col justify-between border-r border-white/10 transition-all duration-200 ${
            isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          } ${isSidebarCollapsed ? 'lg:w-[76px]' : 'w-64'}`}
        >
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.id === activeSection ||
                (item.id === 'products' && activeSection === 'add-product' && editingProduct !== null);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavSelect(item.id)}
                  title={isSidebarCollapsed ? item.label : undefined}
                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-[#2563EB] text-white shadow-md shadow-blue-900/40 font-bold'
                      : item.id === 'logout'
                      ? 'text-rose-300 hover:bg-rose-500/15 hover:text-rose-200'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </div>
                  {!isSidebarCollapsed && item.badge !== undefined && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${
                        isActive ? 'bg-white/20 text-white' : 'bg-white/10 text-slate-200'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Bottom Sidebar Studio Status Widget (Reference Image Bottom Card) */}
          {!isSidebarCollapsed && (
            <div className="p-3 border-t border-white/10">
              <div className="rounded-xl bg-[#071029] border border-white/10 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Klassy Print Live
                  </span>
                  <span className="text-[10px] font-bold text-emerald-400">Firebase Sync</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Catalog Items</span>
                    <span className="font-extrabold text-white tabular-nums">{products.length}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Pending Jobs</span>
                    <span className="font-extrabold text-amber-300 tabular-nums">
                      {pendingOrdersCount}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* Main Content Canvas */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 space-y-5">
          {activeSection === 'dashboard' && (
            <div className="space-y-5">
              {/* Top Mobile Date Filter + Quick Actions Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-black text-slate-900 tracking-tight">
                    Executive Dashboard
                  </h1>
                  <p className="text-xs text-slate-500">
                    Real-time sales, profit margins, print queue &amp; inventory overview
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setActiveSection('add-product');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs whitespace-nowrap"
                  >
                    <PlusCircle className="w-4 h-4" /> Add Product
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection('orders')}
                    className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#2563EB]" /> Orders Queue
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection('inventory')}
                    className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Boxes className="w-4 h-4 text-emerald-600" /> Stock
                  </button>
                </div>
              </div>

              {/* ===============================================================
                  ROW 1: 6 COLORFUL GRADIENT STAT CARDS (MATCHING REFERENCE IMAGE)
                  =============================================================== */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
                {/* 1. Today's Sales (Purple-Indigo) */}
                <div className="rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-500 text-white p-4 shadow-md flex flex-col justify-between min-h-[146px]">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold text-white/85 block">
                        Today&apos;s Sales
                      </span>
                      <div className="text-xl font-black mt-1 tabular-nums">
                        {formatINR(dashboardStats.todaySales)}
                      </div>
                      <span className="text-[10px] font-semibold text-white/90 mt-0.5 block tabular-nums">
                        {dashboardStats.todayVsYesterday} vs yesterday ({dashboardStats.todayOrderCount} ord)
                      </span>
                    </div>
                    <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                      <ShoppingBag className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="mt-2">
                    <SparklineSvg values={dashboardStats.dailySales7} id="today-sales" />
                  </div>
                </div>

                {/* 2. This Month Sales (Emerald Green) */}
                <div className="rounded-2xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-500 text-white p-4 shadow-md flex flex-col justify-between min-h-[146px]">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold text-white/85 block">
                        This Month Sales
                      </span>
                      <div className="text-xl font-black mt-1 tabular-nums">
                        {formatINR(dashboardStats.monthSales)}
                      </div>
                      <span className="text-[10px] font-semibold text-white/90 mt-0.5 block tabular-nums">
                        {dashboardStats.monthVsLast} vs last month ({dashboardStats.monthOrderCount} ord)
                      </span>
                    </div>
                    <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                      <TrendingUp className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="mt-2">
                    <SparklineSvg values={dashboardStats.dailySales7} id="month-sales" />
                  </div>
                </div>

                {/* 3. Today's Profit (Warm Orange) */}
                <div className="rounded-2xl bg-gradient-to-br from-orange-500 via-amber-500 to-orange-400 text-white p-4 shadow-md flex flex-col justify-between min-h-[146px]">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold text-white/85 block">
                        Today&apos;s Profit
                      </span>
                      <div className="text-xl font-black mt-1 tabular-nums">
                        {formatINR(dashboardStats.todayProfit)}
                      </div>
                      <span className="text-[10px] font-semibold text-white/90 mt-0.5 block">
                        Net revenue minus cost
                      </span>
                    </div>
                    <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                      <IndianRupee className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="mt-2">
                    <SparklineSvg values={dashboardStats.dailyProfit7} id="today-profit" />
                  </div>
                </div>

                {/* 4. Total Products (Royal Blue) */}
                <div className="rounded-2xl bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 text-white p-4 shadow-md flex flex-col justify-between min-h-[146px]">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold text-white/85 block">
                        Total Products
                      </span>
                      <div className="text-xl font-black mt-1 tabular-nums">
                        {dashboardStats.totalProducts}
                      </div>
                      <span className="text-[10px] font-semibold text-white/90 mt-0.5 block tabular-nums">
                        {dashboardStats.activeProducts} Active • {categories.length} Categories
                      </span>
                    </div>
                    <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                      <Package className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="mt-2">
                    <SparklineSvg
                      values={[
                        Math.max(0, products.length - 4),
                        Math.max(0, products.length - 3),
                        Math.max(0, products.length - 2),
                        Math.max(0, products.length - 1),
                        products.length
                      ]}
                      id="total-prod"
                    />
                  </div>
                </div>

                {/* 5. Total Customers (Rose-Pink) */}
                <div className="rounded-2xl bg-gradient-to-br from-rose-600 via-pink-600 to-fuchsia-500 text-white p-4 shadow-md flex flex-col justify-between min-h-[146px]">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold text-white/85 block">
                        Total Customers
                      </span>
                      <div className="text-xl font-black mt-1 tabular-nums">
                        {dashboardStats.totalCustomers}
                      </div>
                      <span className="text-[10px] font-semibold text-white/90 mt-0.5 block">
                        Registered &amp; ordering
                      </span>
                    </div>
                    <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="mt-2">
                    <SparklineSvg
                      values={[
                        Math.max(0, allCustomers.length - 3),
                        Math.max(0, allCustomers.length - 2),
                        Math.max(0, allCustomers.length - 1),
                        allCustomers.length
                      ]}
                      id="total-cust"
                    />
                  </div>
                </div>

                {/* 6. Customer Outstanding (Teal-Cyan) */}
                <div className="rounded-2xl bg-gradient-to-br from-teal-600 via-cyan-600 to-sky-500 text-white p-4 shadow-md flex flex-col justify-between min-h-[146px]">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold text-white/85 block">
                        Customer Outstanding
                      </span>
                      <div className="text-xl font-black mt-1 tabular-nums">
                        {formatINR(dashboardStats.outstandingAmount)}
                      </div>
                      <span className="text-[10px] font-semibold text-white/90 mt-0.5 block tabular-nums">
                        {dashboardStats.outstandingCount} pending COD / unpaid
                      </span>
                    </div>
                    <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                      <Wallet className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="mt-2">
                    <SparklineSvg
                      values={[0, dashboardStats.outstandingAmount * 0.6, dashboardStats.outstandingAmount]}
                      id="cust-out"
                    />
                  </div>
                </div>
              </div>

              {/* Master Order & Business Summary Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-2.5">
                {[
                  {
                    label: 'Total Orders',
                    value: dashboardStats.totalOrders,
                    tone: 'bg-white border-slate-200 text-slate-900',
                    onClick: () => setActiveSection('orders')
                  },
                  {
                    label: 'Total Products',
                    value: dashboardStats.totalProducts,
                    tone: 'bg-white border-slate-200 text-[#2563EB]',
                    onClick: () => setActiveSection('products')
                  },
                  {
                    label: 'Total Customers',
                    value: dashboardStats.totalCustomers,
                    tone: 'bg-white border-slate-200 text-purple-700',
                    onClick: () => setActiveSection('customers')
                  },
                  {
                    label: 'Total Sales',
                    value: formatINR(dashboardStats.totalSalesAllTime),
                    tone: 'bg-white border-slate-200 text-emerald-700',
                    onClick: () => setActiveSection('payments')
                  },
                  {
                    label: 'Pending Orders',
                    value: dashboardStats.pendingNewOrdersCount,
                    tone: 'bg-amber-50/70 border-amber-200 text-amber-800',
                    onClick: () => setActiveSection('orders')
                  },
                  {
                    label: 'Delivered Orders',
                    value: dashboardStats.deliveredOrdersCount,
                    tone: 'bg-emerald-50/70 border-emerald-200 text-emerald-800',
                    onClick: () => setActiveSection('orders')
                  },
                  {
                    label: 'Cancelled Orders',
                    value: dashboardStats.cancelledOrdersCount,
                    tone: 'bg-rose-50/70 border-rose-200 text-rose-700',
                    onClick: () => setActiveSection('orders')
                  }
                ].map((kpi) => (
                  <button
                    key={kpi.label}
                    type="button"
                    onClick={kpi.onClick}
                    className={`rounded-xl border p-3 text-left shadow-xs hover:shadow-sm transition-all ${kpi.tone}`}
                  >
                    <div className="text-[11px] font-bold text-slate-500 truncate">{kpi.label}</div>
                    <div className="text-lg font-black mt-0.5 tabular-nums">{kpi.value}</div>
                  </button>
                ))}
              </div>

              {/* ===============================================================
                  ROW 2: SALES OVERVIEW + SALES BY CATEGORY + COLLECTION SUMMARY
                  =============================================================== */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-5">
                  <SalesOverviewChart
                    data={salesOverviewSeries}
                    period={chartPeriod}
                    onPeriodChange={setChartPeriod}
                  />
                </div>

                <div className="lg:col-span-4">
                  <CategoryDonutChart
                    slices={categoryDonutData.slices}
                    totalRevenue={categoryDonutData.total}
                  />
                </div>

                {/* Collection Summary */}
                <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                      Collection Summary
                    </h3>
                    <span className="text-[11px] font-semibold text-slate-500">
                      ({dateRangeLabel[dateRange]})
                    </span>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="flex items-center justify-between py-1">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                          <Banknote className="w-4 h-4" />
                        </span>
                        <span className="font-semibold text-slate-800">Cash on Delivery</span>
                      </div>
                      <div className="flex items-center gap-3 tabular-nums">
                        <span className="font-bold text-slate-900">{formatINR(collectionSummary.cod)}</span>
                        <span className="text-slate-500 w-8 text-right">{collectionSummary.codPct}%</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between py-1">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-lg bg-blue-100 text-[#2563EB] flex items-center justify-center">
                          <Smartphone className="w-4 h-4" />
                        </span>
                        <span className="font-semibold text-slate-800">UPI / QR Pay</span>
                      </div>
                      <div className="flex items-center gap-3 tabular-nums">
                        <span className="font-bold text-slate-900">{formatINR(collectionSummary.upi)}</span>
                        <span className="text-slate-500 w-8 text-right">{collectionSummary.upiPct}%</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between py-1">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                          <CreditCard className="w-4 h-4" />
                        </span>
                        <span className="font-semibold text-slate-800">Online Payment</span>
                      </div>
                      <div className="flex items-center gap-3 tabular-nums">
                        <span className="font-bold text-slate-900">
                          {formatINR(collectionSummary.online)}
                        </span>
                        <span className="text-slate-500 w-8 text-right">{collectionSummary.onlinePct}%</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between py-1">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
                          <Clock className="w-4 h-4" />
                        </span>
                        <span className="font-semibold text-slate-800">Pending / Refunded</span>
                      </div>
                      <div className="text-right tabular-nums">
                        <div className="font-bold text-amber-600">
                          {formatINR(collectionSummary.pending)}
                        </div>
                        <div className="text-[10px] text-rose-600">
                          Ref: {formatINR(collectionSummary.refunded)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 bg-emerald-50/70 -mx-2 px-3 py-2.5 rounded-xl flex items-center justify-between">
                    <span className="font-extrabold text-slate-900 text-xs">Total Paid Collection</span>
                    <span className="font-black text-emerald-700 text-base tabular-nums">
                      {formatINR(collectionSummary.paid)}
                    </span>
                  </div>
                </div>
              </div>

              {/* ===============================================================
                  ROW 3: TOP 5 BEST SELLERS + STOCK SUMMARY + LOW STOCK ALERT
                  =============================================================== */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Top 5 Best Selling Products */}
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base mb-3">
                      Top 5 Best Selling Products
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-50 text-[11px] text-slate-500 font-bold border-b border-slate-100">
                            <th className="py-2 px-2">#</th>
                            <th className="py-2 px-2">Product Name</th>
                            <th className="py-2 px-2 text-right">Qty Sold</th>
                            <th className="py-2 px-2 text-right">Sales (₹)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {topSellingProducts.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="py-8 text-center text-slate-400">
                                Orders placed by customers will appear here automatically.
                              </td>
                            </tr>
                          ) : (
                            topSellingProducts.map((item, idx) => (
                              <tr key={item.id}>
                                <td className="py-2.5 px-2 font-bold text-slate-500 tabular-nums">
                                  {idx + 1}
                                </td>
                                <td className="py-2.5 px-2 font-semibold text-slate-800 truncate max-w-[180px]">
                                  {item.name}
                                </td>
                                <td className="py-2.5 px-2 text-right font-bold tabular-nums text-slate-700">
                                  {item.qty}
                                </td>
                                <td className="py-2.5 px-2 text-right font-extrabold tabular-nums text-slate-900">
                                  {formatINR(item.sales)}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSection('products')}
                    className="mt-3 pt-2 border-t border-slate-100 text-xs font-bold text-[#2563EB] hover:underline inline-flex items-center justify-center gap-1"
                  >
                    View All Products <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Stock Summary */}
                <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base mb-3">
                      Stock Summary
                    </h3>
                    <div className="space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-lg bg-blue-100 text-[#2563EB] flex items-center justify-center">
                            <Package className="w-4 h-4" />
                          </span>
                          <span className="font-semibold text-slate-700">Total Products</span>
                        </div>
                        <span className="font-black text-slate-900 tabular-nums">{products.length}</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                            <Boxes className="w-4 h-4" />
                          </span>
                          <span className="font-semibold text-slate-700">Total Stock Units</span>
                        </div>
                        <span className="font-black text-slate-900 tabular-nums">{totalStockUnits}</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                            <IndianRupee className="w-4 h-4" />
                          </span>
                          <span className="font-semibold text-slate-700">Inventory Value</span>
                        </div>
                        <span className="font-black text-slate-900 tabular-nums">
                          {formatINR(totalInventoryVal)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
                            <Printer className="w-4 h-4" />
                          </span>
                          <span className="font-semibold text-slate-700">Customizable Gifts</span>
                        </div>
                        <span className="font-black text-slate-900 tabular-nums">
                          {products.filter((p) => p.isCustomizable).length}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveSection('inventory')}
                    className="mt-3 pt-2 border-t border-slate-100 text-xs font-bold text-[#2563EB] hover:underline inline-flex items-center justify-center gap-1"
                  >
                    View Stock Report <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Low Stock Alert */}
                <div className="lg:col-span-4 bg-white rounded-2xl border border-rose-200/80 shadow-xs overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="bg-rose-50 px-4 py-3 border-b border-rose-100 flex items-center justify-between">
                      <span className="font-bold text-rose-700 text-xs sm:text-sm flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4" />
                        Low Stock Alert ({lowStockProducts.length} Items)
                      </span>
                    </div>
                    <div className="p-3 overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="text-[11px] text-slate-500 font-bold border-b border-slate-100">
                            <th className="py-1.5 px-2">Item Name</th>
                            <th className="py-1.5 px-2">Stock</th>
                            <th className="py-1.5 px-2 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {lowStockProducts.length === 0 ? (
                            <tr>
                              <td colSpan={3} className="py-8 text-center text-emerald-700 font-semibold">
                                All catalog products have healthy stock levels.
                              </td>
                            </tr>
                          ) : (
                            lowStockProducts.slice(0, 4).map((p) => (
                              <tr key={p.id}>
                                <td className="py-2 px-2 font-semibold text-slate-800 truncate max-w-[160px]">
                                  {p.name}
                                </td>
                                <td className="py-2 px-2 font-bold tabular-nums text-slate-700">
                                  {p.stock}
                                </td>
                                <td className="py-2 px-2 text-right">
                                  <span
                                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                      p.stock === 0
                                        ? 'bg-rose-600 text-white'
                                        : p.stock <= 3
                                        ? 'bg-orange-500 text-white'
                                        : 'bg-rose-100 text-rose-700'
                                    }`}
                                  >
                                    {p.stock === 0 ? 'Out' : p.stock <= 3 ? 'Critical' : 'Low'}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSection('inventory')}
                    className="py-2.5 border-t border-slate-100 text-xs font-bold text-[#2563EB] hover:underline inline-flex items-center justify-center gap-1"
                  >
                    View All Low Stock <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* ===============================================================
                  ROW 4: MONTHLY PROFIT TREND + RECENT TRANSACTIONS + WEBSITE PERFORMANCE
                  =============================================================== */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-4">
                  <MonthlyProfitBarChart data={monthlyProfitSeries} />
                </div>

                {/* Recent Transactions Feed */}
                <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                        Recent Transactions
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveSection('orders')}
                        className="text-xs font-bold text-[#2563EB] hover:underline inline-flex items-center gap-1"
                      >
                        View All <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      {adminActivities.length === 0 && orders.length === 0 ? (
                        <div className="py-10 text-center text-slate-400">
                          Recent orders, customer signups &amp; stock updates will appear here live.
                        </div>
                      ) : adminActivities.length > 0 ? (
                        adminActivities.slice(0, 5).map((act) => (
                          <div
                            key={act.id}
                            className="flex items-center justify-between gap-2.5 py-1.5 border-b border-slate-100 last:border-b-0"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                  act.type.includes('Order')
                                    ? 'bg-blue-100 text-[#2563EB]'
                                    : act.type.includes('Payment')
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : act.type.includes('Stock')
                                    ? 'bg-amber-100 text-amber-700'
                                    : 'bg-purple-100 text-purple-700'
                                }`}
                              >
                                {act.type.includes('Payment') ? (
                                  <CheckCircle2 className="w-4 h-4" />
                                ) : act.type.includes('Stock') ? (
                                  <RefreshCcw className="w-4 h-4" />
                                ) : (
                                  <ShoppingBag className="w-4 h-4" />
                                )}
                              </span>
                              <div className="min-w-0">
                                <div className="font-bold text-slate-900 truncate">{act.title}</div>
                                <div className="text-[11px] text-slate-500 truncate">{act.detail}</div>
                              </div>
                            </div>
                            <div className="text-right shrink-0 tabular-nums">
                              {act.amount !== undefined && (
                                <div className="font-extrabold text-slate-900">
                                  {formatINR(act.amount)}
                                </div>
                              )}
                              <div className="text-[10px] text-slate-400">
                                {act.createdAtMs
                                  ? new Date(act.createdAtMs).toLocaleTimeString('en-IN', {
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })
                                  : 'Now'}
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        orders.slice(0, 5).map((ord) => (
                          <div
                            key={ord.id}
                            className="flex items-center justify-between gap-2.5 py-1.5 border-b border-slate-100 last:border-b-0"
                          >
                            <div className="min-w-0">
                              <div className="font-mono font-bold text-[#2563EB] truncate">{ord.id}</div>
                              <div className="text-[11px] text-slate-500 truncate">
                                Customer: {ord.customerName}
                              </div>
                            </div>
                            <div className="text-right shrink-0 tabular-nums">
                              <div className="font-extrabold text-slate-900">{formatINR(ord.total)}</div>
                              <div className="text-[10px] text-slate-400">{ord.date}</div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Website Performance */}
                <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                        Website Performance
                      </h3>
                      <span className="text-[11px] font-semibold text-slate-500">Live Metrics</span>
                    </div>

                    <div className="space-y-3 text-xs">
                      {[
                        {
                          label: 'Total Orders',
                          display: `${websitePerf.totalOrders} orders`,
                          pct: Math.min(100, Math.max(8, websitePerf.totalOrders * 8)),
                          color: 'bg-[#2563EB]'
                        },
                        {
                          label: 'Product Views',
                          display: `${websitePerf.totalViews} views`,
                          pct: Math.min(100, Math.max(8, websitePerf.totalViews * 2)),
                          color: 'bg-emerald-500'
                        },
                        {
                          label: 'Top Viewed Category',
                          display: websitePerf.topViewedCategory,
                          pct: websitePerf.totalViews > 0 ? 72 : 10,
                          color: 'bg-amber-500'
                        },
                        {
                          label: 'Registered Customers',
                          display: `${websitePerf.newCustomers} users`,
                          pct: Math.min(100, Math.max(8, websitePerf.newCustomers * 10)),
                          color: 'bg-purple-500'
                        },
                        {
                          label: 'View-to-Order Rate',
                          display: `${websitePerf.convRate}%`,
                          pct: Math.max(6, websitePerf.convRate),
                          color: 'bg-rose-500'
                        }
                      ].map((row) => (
                        <div key={row.label} className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-700">{row.label}</span>
                            <span className="font-bold text-slate-900 tabular-nums">{row.display}</span>
                          </div>
                          <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div
                              style={{ width: `${row.pct}%` }}
                              className={`h-full rounded-full ${row.color}`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'products' && (
            <AdminProductsView
              globalSearch={globalSearch}
              onStartAdd={() => {
                setEditingProduct(null);
                setActiveSection('add-product');
              }}
              onStartEdit={(product) => {
                setEditingProduct(product);
                setActiveSection('add-product');
              }}
            />
          )}

          {activeSection === 'add-product' && (
            <AdminProductEditorView
              editingProduct={editingProduct}
              onDone={() => {
                setEditingProduct(null);
                setActiveSection('products');
              }}
            />
          )}

          {activeSection === 'categories' && <AdminCategoriesView />}
          {activeSection === 'inventory' && <AdminInventoryView />}
          {activeSection === 'orders' && <AdminOrdersView globalSearch={globalSearch} />}
          {activeSection === 'invoices' && (
            <AdminInvoicesView
              globalSearch={globalSearch}
              onOpenThemeStudio={() => setActiveSection('invoice-studio')}
            />
          )}
          {activeSection === 'invoice-studio' && <AdminThemeStudioView />}
          {activeSection === 'festival-theme' && (
            <AdminFestivalView onOpenBannerManager={() => setActiveSection('website')} />
          )}
          {activeSection === 'customers' && <AdminCustomersView globalSearch={globalSearch} />}
          {activeSection === 'payments' && <AdminPaymentsView />}
          {activeSection === 'shipping' && <AdminShippingView />}
          {activeSection === 'invoice-settings' && (
            <AdminShippingInvoiceSettingsView
              onOpenThemeStudio={() => setActiveSection('invoice-studio')}
            />
          )}
          {activeSection === 'coupons' && <AdminCouponsView />}
          {activeSection === 'reviews' && <AdminReviewsView />}
          {activeSection === 'reports' && <AdminReportsView />}
          {activeSection === 'website' && <AdminWebsiteView />}
          {activeSection === 'profile' && <AdminAccountSettings />}
          {activeSection === 'settings' && <AdminSettingsView />}
        </main>
      </div>
    </div>
  );
};
