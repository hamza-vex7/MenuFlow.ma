export type Metric = { value: number; change?: number };

export type ChartPoint = { date: string; value: number };

export type DashboardOrder = {
  id: string;
  orderNumber: string;
  status: string;
  customerName: string | null;
  customerPhone: string | null;
  tableNumber: string | null;
  total: number;
  currency: string;
  createdAt: string;
  items: { quantity: number; productName: string }[];
  whatsappUrl: string | null;
};

export type DashboardData = {
  range: string;
  restaurant: { name: string; currency: string };
  stats: {
    scans: Metric;
    orders: Metric;
    products: Metric;
    menuViews: Metric;
  };
  chart: ChartPoint[];
  recentOrders: DashboardOrder[];
  topProducts: { id: string; name: string; imageUrl: string | null; views: number; orders: number }[];
  subscription: {
    plan: string;
    planLabel: string;
    priceLabel: string;
    status: string;
    renewalDate: string | null;
    daysRemaining: number | null;
    usagePercent: number;
    usageLabel: string;
    productCount: number;
    productLimit: number | null;
  } | null;
};

export type AnalyticsData = {
  range: string;
  metrics: {
    scans: Metric;
    menuViews: Metric;
    orders: Metric;
    conversionRate: Metric;
    uniqueVisitors: Metric;
    revenue: Metric;
    averageOrderValue: Metric;
    customers: Metric;
  };
  scansChart: ChartPoint[];
  ordersChart: ChartPoint[];
  customersChart: ChartPoint[];
  popularProducts: { id: string; name: string; imageUrl: string | null; views: number; price: number }[];
};

export type Category = {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  isVisible: boolean;
  sortOrder: number;
  _count?: { products: number };
};

export type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  categoryId: string;
  imageUrl: string | null;
  isAvailable: boolean;
  isPopular: boolean;
  isFeatured: boolean;
  isVegetarian: boolean;
  isSpicy: boolean;
  isNew: boolean;
  views: number;
  category?: { id: string; name: string } | null;
  images?: { id: string; url: string }[];
  extras?: { id: string; name: string; price: number }[];
};

export type OrderRecord = {
  id: string;
  orderNumber: string;
  status: string;
  customerName: string | null;
  customerPhone: string | null;
  tableNumber: string | null;
  notes: string | null;
  subtotal: number;
  total: number;
  currency: string;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    extras?: string | null;
    notes?: string | null;
  }[];
  customer?: { id: string; name: string } | null;
};

export type CustomerRecord = {
  id: string;
  name: string;
  phone: string | null;
  totalOrders: number;
  totalSpent: number;
  lastOrderAt: string | null;
  createdAt: string;
};
