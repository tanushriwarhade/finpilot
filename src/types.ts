export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id?: string;
  userId: string;
  amount: number;
  merchant: string;
  category: string;
  type: TransactionType;
  date: string;
  rawText?: string;
  isAIAutoCategorized: boolean;
  createdAt?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  healthScore: number;
  currency: string;
  updatedAt: string;
}

export interface Budget {
  id?: string;
  userId: string;
  category: string;
  limit: number;
  period: 'monthly' | 'weekly';
  spent: number;
}

export interface Simulation {
  id?: string;
  userId: string;
  name: string;
  description: string;
  impact: any;
  createdAt: string;
}

export interface FinancialInsight {
  id?: string;
  userId: string;
  type: 'pattern' | 'alert' | 'advice';
  message: string;
  priority: 'low' | 'medium' | 'high';
  read: boolean;
  createdAt: string;
}
