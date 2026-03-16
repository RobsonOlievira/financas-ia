
export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE'
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
  type: TransactionType;
  paid: boolean; // New field for status check
  order?: number; // Field for manual ordering
}

export interface Investment {
  id: string;
  appliedDate: string;
  maturityDate: string;
  brokerage: string;
  assetName: string; // Título/Papel
  quantity: number;
  initialPrice: number; // Valor do título na data (sempre em BRL para consistência)
  currentPrice: number; // Valor na corretora neste dia (sempre em BRL)
  type: 'STOCK' | 'CRYPTO' | 'FIXED_INCOME' | 'OTHER' | 'FII' | 'INTERNATIONAL' | 'MANUAL_BALANCE';
  exchangeRate?: number; // Cotação do dólar no dia da compra (apenas para INTERNATIONAL)
  foreignPrice?: number; // Preço unitário original em moeda estrangeira (apenas para INTERNATIONAL)
  balanceHistory?: Record<string, number>; // Key format: "YYYY-M" (e.g. "2024-0" for Jan 2024)
}

export interface Dividend {
  id: string;
  date: string;
  brokerage: string;
  amount: number;
  ticker?: string; // Opcional (ex: PETR4)
  type: string; // Ex: Dividendo, JCP, Rendimento
}

export interface Reconciliation {
  id: string;
  month: number; // 0-11
  year: number;
  brokerage: string;
  initialBalance: number; // Valor dia 01
  // Composição Final
  balanceAccount: number; // Saldo em conta
  fixedIncome: number; // Renda Fixa
  funds: number; // Fundos
  treasury: number; // Tesouro
  variableIncome: number; // Ações/FIIs (opcional)
  // Fluxo
  deposits: number; // Aportes
  withdrawals: number; // Retiradas
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  year: number;
}

export interface Goal {
  id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  deadline: string;
  // Records which months (YYYY-MM) have been "checked"/paid
  history: Record<string, boolean>; 
}

export interface BankAccount {
  id: string;
  bankCode: string;
  institutionName: string;
  agency: string;
  accountNumber: string;
  pixKey: string;
  accountType: string;
  cpfCnpj: string;
  username: string;
  password?: string; // Stored locally for demo purposes
  signature?: string;
  notes: string;
}

export interface UserStats {
  balance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  investmentValue: number;
}
