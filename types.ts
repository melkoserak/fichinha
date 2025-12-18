export interface UserProfile {
  name: string;
  workLocation: 'home' | 'outside';
  fixedCosts: number; // "Contas do Mês"
  daysPerWeek: number;
  hoursPerDay: number;
  desiredSalary: number; // "Quanto quer tirar livre"
  hourlyRate: number; // Calculated value
  onboardingComplete: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Ingredient {
  id: string;
  name: string;
  cost: number;
}

export interface Product {
  id: string;
  type: 'product' | 'service'; 
  name: string;
  
  // Production Details
  ingredients?: Ingredient[]; // List of materials
  batchSize: number; // "Rendimento" (ex: 50 units)
  timeToProduceBatchMinutes: number; // Time to make the WHOLE batch
  
  // Unit Details (Calculated)
  materialCostPerUnit: number; // Total Ingredients / Batch Size
  laborCostPerUnit: number; 
  
  // Sales Strategy
  marketPrice: number; // Selling price
  profitMarginPercent: number;
  finalPrice: number;
  profitValue: number;
  
  createdAt: string;
}

export interface Transaction {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  unitCost: number; // Added to freeze cost at time of sale
  total: number;
  date: string; // ISO String
}

export interface DailyClosing {
  id: string;
  date: string;
  totalEarned: number;
  notes?: string;
  sentiment: 'good' | 'neutral' | 'bad';
  createdAt: string;
}

// Navigation State
export enum Screen {
  ONBOARDING_1_SALARY = 'ONBOARDING_1_SALARY',
  ONBOARDING_2_CONTEXT = 'ONBOARDING_2_CONTEXT',
  ONBOARDING_3_COSTS = 'ONBOARDING_3_COSTS',
  ONBOARDING_4_ROUTINE = 'ONBOARDING_4_ROUTINE',
  ONBOARDING_5_NAME = 'ONBOARDING_5_NAME',
  
  DASHBOARD = 'DASHBOARD',
  
  CALCULATOR_TYPE_SELECT = 'CALCULATOR_TYPE_SELECT',
  CALCULATOR_INGREDIENTS = 'CALCULATOR_INGREDIENTS', // New Step
  CALCULATOR_PRODUCTION = 'CALCULATOR_PRODUCTION',   // New Step
  CALCULATOR_SIMULATOR = 'CALCULATOR_SIMULATOR',     // The Result
  
  SERVICE_DETAILS = 'SERVICE_DETAILS',
  DAILY_CLOSE = 'DAILY_CLOSE',
  PAYWALL = 'PAYWALL'
}