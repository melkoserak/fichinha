import { UserProfile, Product, DailyClosing, Transaction } from '../types';

const KEYS = {
  PROFILE: 'fichinha_profile',
  PRODUCTS: 'fichinha_products',
  CLOSINGS: 'fichinha_closings',
  TRANSACTIONS: 'fichinha_transactions'
};

// Helper to simulate async behavior (good for future migration to real DB)
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const StorageService = {
  getProfile: (): UserProfile | null => {
    const data = localStorage.getItem(KEYS.PROFILE);
    return data ? JSON.parse(data) : null;
  },

  saveProfile: async (profile: UserProfile): Promise<void> => {
    // Audit fields
    const now = new Date().toISOString();
    const existing = StorageService.getProfile();
    const payload = {
      ...profile,
      createdAt: existing?.createdAt || now,
      updatedAt: now
    };
    localStorage.setItem(KEYS.PROFILE, JSON.stringify(payload));
    await delay(100); // Simulate write time
  },

  getProducts: (): Product[] => {
    const data = localStorage.getItem(KEYS.PRODUCTS);
    return data ? JSON.parse(data) : [];
  },

  saveProduct: async (product: Product): Promise<void> => {
    const products = StorageService.getProducts();
    const index = products.findIndex(p => p.id === product.id);
    
    if (index >= 0) {
      products[index] = product;
    } else {
      products.push({ ...product, createdAt: new Date().toISOString() });
    }
    
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
    await delay(100);
  },

  getClosings: (): DailyClosing[] => {
    const data = localStorage.getItem(KEYS.CLOSINGS);
    return data ? JSON.parse(data) : [];
  },

  saveDailyClosing: async (closing: DailyClosing): Promise<void> => {
    const closings = StorageService.getClosings();
    closings.push({ ...closing, createdAt: new Date().toISOString() });
    localStorage.setItem(KEYS.CLOSINGS, JSON.stringify(closings));
    await delay(100);
  },

  // --- TRANSACTION METHODS ---
  
  getTransactions: (): Transaction[] => {
    const data = localStorage.getItem(KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  },

  saveTransaction: async (transaction: Transaction): Promise<void> => {
    const list = StorageService.getTransactions();
    const index = list.findIndex(t => t.id === transaction.id);
    if (index >= 0) {
      list[index] = transaction;
    } else {
      list.push(transaction);
    }
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(list));
    await delay(50);
  },

  deleteTransaction: async (id: string): Promise<void> => {
    const list = StorageService.getTransactions();
    const newList = list.filter(t => t.id !== id);
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(newList));
    await delay(50);
  },

  // Aggregations
  getSalesSummary: () => {
    const transactions = StorageService.getTransactions();
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Filter current month
    const monthlyTransactions = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const totalRevenueMonth = monthlyTransactions.reduce((acc, t) => acc + t.total, 0);

    return {
      monthlyTransactions,
      totalRevenueMonth
    };
  },

  getProductSalesMonth: (productId: string) => {
    const { monthlyTransactions } = StorageService.getSalesSummary();
    const productSales = monthlyTransactions.filter(t => t.productId === productId);
    
    return {
      unitsSold: productSales.reduce((acc, t) => acc + t.quantity, 0),
      revenue: productSales.reduce((acc, t) => acc + t.total, 0)
    };
  },

  // Logic: Calculate Hourly Rate
  // Formula: (Fixed Costs + Desired Salary) / (Days/Week * 4 Weeks * Hours/Day)
  calculateHourlyRate: (costs: number, salary: number, days: number, hours: number): number => {
    const totalMonthlyNeed = costs + salary;
    const totalHoursMonth = days * 4 * hours;
    if (totalHoursMonth === 0) return 0;
    return parseFloat((totalMonthlyNeed / totalHoursMonth).toFixed(2));
  }
};