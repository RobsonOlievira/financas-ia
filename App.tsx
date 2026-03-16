
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  PieChart, 
  TrendingUp, 
  BrainCircuit, 
  PlusCircle, 
  Menu,
  Wallet,
  Landmark,
  ShieldCheck,
  X,
  ChevronDown,
  ListChecks,
  Target,
  Settings,
  LogOut,
  Loader2,
  AlertTriangle
} from 'lucide-react';

import Dashboard from './components/Dashboard';
import TransactionsPage from './components/TransactionsPage';
import InvestmentsPage from './components/InvestmentsPage';
import BudgetPage from './components/BudgetPage';
import AIInsightsPage from './components/AIInsightsPage';
import BankAccountsPage from './components/BankAccountsPage';
import GoalsPage from './components/GoalsPage';
import SettingsPage from './components/SettingsPage';
import LoginPage from './components/LoginPage';
import { Transaction, Investment, TransactionType, Budget, BankAccount, Dividend, Goal, Reconciliation } from './types';
import { defaultData } from './services/defaultData';

// Firebase Imports
import { auth, db } from './services/firebase';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [permissionError, setPermissionError] = useState(false);

  // Application Data States
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [dividends, setDividends] = useState<Dividend[]>([]);
  const [reconciliations, setReconciliations] = useState<Reconciliation[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);

  // UI States
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // 1. Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await loadUserData(currentUser.uid);
      } else {
        // Clear data on logout
        setTransactions([]);
        setInvestments([]);
        setDividends([]);
        setReconciliations([]);
        setBudgets([]);
        setAccounts([]);
        setGoals([]);
        setPermissionError(false);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Load Data from Firestore
  const loadUserData = async (uid: string) => {
    setDataLoading(true);
    setPermissionError(false);
    try {
      const docRef = doc(db, "users", uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setTransactions(data.transactions || []);
        setInvestments(data.investments || []);
        setDividends(data.dividends || []);
        setReconciliations(data.reconciliations || []);
        setBudgets(data.budgets || []);
        setAccounts(data.accounts || []);
        setGoals(data.goals || []);
      } else {
        // New User: Initialize with DEFAULT BACKUP DATA
        const initialData = defaultData;
        
        setTransactions(initialData.transactions);
        setInvestments(initialData.investments);
        setDividends(initialData.dividends);
        setReconciliations([]);
        setBudgets(initialData.budgets);
        setAccounts(initialData.accounts);
        setGoals(initialData.goals);

        await setDoc(docRef, { ...initialData, reconciliations: [] });
      }
    } catch (error: any) {
      console.error("Error loading data:", error);
      if (error.code === 'permission-denied') {
        setPermissionError(true);
      } else {
        alert("Erro ao carregar dados da nuvem. Verifique sua conexao.");
      }
    } finally {
      setDataLoading(false);
    }
  };

  // 3. Save Data to Firestore (Debounced)
  useEffect(() => {
    if (user && !dataLoading && !loading && !permissionError) {
      const saveData = async () => {
        try {
          await setDoc(doc(db, "users", user.uid), {
            transactions,
            investments,
            dividends,
            reconciliations,
            budgets,
            accounts,
            goals
          }, { merge: true });
        } catch (error: any) {
          console.error("Error saving data:", error);
          if (error.code === 'permission-denied') {
             setPermissionError(true);
          }
        }
      };
      
      const timeoutId = setTimeout(saveData, 2000);
      return () => clearTimeout(timeoutId);
    }
  }, [transactions, investments, dividends, reconciliations, budgets, accounts, goals, user, dataLoading, loading, permissionError]);

  // Handlers
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const addTransaction = (t: Omit<Transaction, 'id'>) => {
    const newTransaction = { ...t, id: Math.random().toString(36).substr(2, 9) };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const updateTransaction = (id: string, updatedData: Partial<Transaction>) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...updatedData } : t));
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const addInvestment = (inv: Omit<Investment, 'id'>) => {
    const newInv = { ...inv, id: Math.random().toString(36).substr(2, 9) };
    setInvestments(prev => [newInv, ...prev]);
  };

  const updateInvestment = (id: string, updatedData: Partial<Investment>) => {
    setInvestments(prev => prev.map(inv => inv.id === id ? { ...inv, ...updatedData } : inv));
  };

  const deleteInvestment = (id: string) => {
    setInvestments(prev => prev.filter(inv => inv.id !== id));
  };

  const addDividend = (div: Omit<Dividend, 'id'>) => {
    const newDiv = { ...div, id: Math.random().toString(36).substr(2, 9) };
    setDividends(prev => [newDiv, ...prev]);
  };

  const updateDividend = (id: string, updatedData: Partial<Dividend>) => {
      setDividends(prev => prev.map(d => d.id === id ? { ...d, ...updatedData } : d));
  };

  const deleteDividend = (id: string) => {
    setDividends(prev => prev.filter(d => d.id !== id));
  };

  const handleBankSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
        setIsSyncing(false);
        alert("Sincronizacao concluida com sucesso! Suas informacoes bancarias estao atualizadas.");
    }, 2000);
  };

  if (loading || dataLoading) {
    return (
      <div className="h-screen w-full bg-[#141414] flex flex-col items-center justify-center text-[#a17af0] space-y-4">
        <Loader2 className="animate-spin w-10 h-10" />
        <p className="text-white font-rajdhani animate-pulse">Sincronizando dados...</p>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <Router>
      <div className="flex h-screen bg-[#141414] text-slate-200 overflow-hidden font-sans relative">
        
        {permissionError && (
            <div className="absolute top-0 left-0 w-full bg-rose-600 text-white z-[100] px-4 py-3 flex items-center justify-between shadow-xl">
                <div className="flex items-center gap-3">
                    <AlertTriangle size={24} className="animate-pulse" />
                    <div>
                        <p className="font-bold font-rajdhani">ERRO DE PERMISSAO NO FIREBASE</p>
                        <p className="text-xs text-rose-100 font-inter">
                            O app nao pode salvar seus dados. Va no Console Firebase &gt; Firestore &gt; Regras e altere para: 
                            <code className="bg-black/30 px-1 mx-1 rounded">allow read, write: if request.auth != null;</code>
                        </p>
                    </div>
                </div>
                <button 
                    onClick={() => window.location.reload()} 
                    className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-bold transition-all"
                >
                    Tentar Novamente
                </button>
            </div>
        )}

        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-20 lg:hidden" 
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        <aside className={`
          fixed lg:relative inset-y-0 left-0 w-72 glass-panel z-30 
          transform transition-transform duration-300 ease-in-out border-r border-[#a17af0]/10
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          <div className="flex flex-col h-full bg-[#141414]/50">
            <div className="p-8 flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-[#a17af0] to-[#5b21b6] rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(161,122,240,0.3)]">
                <Wallet className="text-white w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white tracking-wide font-rajdhani">Financas AI</h1>
                <p className="text-xs text-[#a17af0] tracking-wider uppercase font-inter">Premium Edition</p>
              </div>
            </div>

            <nav className="flex-1 px-4 space-y-3 mt-4 overflow-y-auto custom-scrollbar">
              <NavItem to="/" icon={<LayoutDashboard size={22} />} label="Dashboard" onClick={() => setIsSidebarOpen(false)} />
              <NavItem to="/transactions" icon={<ListChecks size={22} />} label="Controle Financeiro" onClick={() => setIsSidebarOpen(false)} />
              <NavItem to="/investments" icon={<TrendingUp size={22} />} label="Investimentos" onClick={() => setIsSidebarOpen(false)} />
              <NavItem to="/goals" icon={<Target size={22} />} label="Metas Financeiras" onClick={() => setIsSidebarOpen(false)} />
              <NavItem to="/budget" icon={<PieChart size={22} />} label="Orcamentos" onClick={() => setIsSidebarOpen(false)} />
              <NavItem to="/accounts" icon={<Landmark size={22} />} label="Contas & Bancos" onClick={() => setIsSidebarOpen(false)} />
              <NavItem to="/insights" icon={<BrainCircuit size={22} />} label="AI Insights" onClick={() => setIsSidebarOpen(false)} />
              <div className="my-2 border-t border-white/5"></div>
              <NavItem to="/settings" icon={<Settings size={22} />} label="Configuracoes" onClick={() => setIsSidebarOpen(false)} />
            </nav>

            <div className="p-6 border-t border-white/5 space-y-4">
              <div className="bg-gradient-to-r from-[#1e1e1e] to-[#252525] border border-white/5 rounded-2xl p-4 shadow-lg">
                <div className="flex items-center gap-2 mb-2 text-[#a17af0]">
                  <ShieldCheck size={16} />
                  <p className="text-xs font-bold uppercase tracking-wider font-rajdhani">Status Protegido</p>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed font-inter truncate" title={user.email || ''}>{user.email}</p>
              </div>
              
              <button 
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 py-3 rounded-xl transition-all font-rajdhani font-bold border border-rose-500/20"
              >
                <LogOut size={18} /> Sair
              </button>
            </div>
          </div>
        </aside>

        <main className={`flex-1 flex flex-col min-w-0 overflow-hidden bg-[#141414] transition-all ${permissionError ? 'pt-14' : ''}`}>
          <header className="h-20 bg-[#141414]/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-6 lg:px-10 z-10">
            <button 
              className="lg:hidden p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>
            <div className="flex-1 lg:flex-none">
              <h2 className="text-xl font-bold text-white lg:hidden font-rajdhani">Financas AI</h2>
            </div>
            <div className="flex items-center gap-6">
              <button 
                className="bg-[#a17af0] hover:bg-[#8e62d4] text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-[0_0_15px_rgba(161,122,240,0.3)] flex items-center gap-2 font-rajdhani"
                onClick={() => setIsQuickAddOpen(true)}
              >
                <PlusCircle size={18} />
                <span className="hidden sm:inline">Lancamento Rapido</span>
              </button>
              <div className="flex items-center gap-3 pl-6 border-l border-white/10">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-white font-rajdhani">Usuario Premium</p>
                  <p className="text-xs text-slate-500 font-inter">Cloud Sync Active</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#a17af0] to-purple-900 border-2 border-[#141414] ring-2 ring-[#a17af0]/30 flex items-center justify-center font-bold text-white">
                    {user.email ? user.email[0].toUpperCase() : 'U'}
                </div>
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-6 lg:p-10 scroll-smooth">
            <Routes>
              <Route path="/" element={<Dashboard transactions={transactions} investments={investments} onSync={handleBankSync} isSyncing={isSyncing} />} />
              <Route path="/transactions" element={
                <TransactionsPage 
                  transactions={transactions} 
                  dividends={dividends}
                  onAdd={addTransaction}
                  onUpdate={updateTransaction}
                  onDelete={deleteTransaction}
                />
              } />
              <Route path="/investments" element={
                <InvestmentsPage 
                  investments={investments} 
                  onAdd={addInvestment} 
                  onUpdate={updateInvestment}
                  onDelete={deleteInvestment}
                  dividends={dividends}
                  onAddDividend={addDividend}
                  onDeleteDividend={deleteDividend}
                  onUpdateDividend={updateDividend}
                  reconciliations={reconciliations}
                  setReconciliations={setReconciliations}
                />
              } />
              <Route path="/goals" element={<GoalsPage goals={goals} setGoals={setGoals} />} />
              <Route path="/budget" element={<BudgetPage transactions={transactions} budgets={budgets} setBudgets={setBudgets} />} />
              <Route path="/accounts" element={<BankAccountsPage accounts={accounts} setAccounts={setAccounts} />} />
              <Route path="/insights" element={<AIInsightsPage transactions={transactions} investments={investments} />} />
              <Route path="/settings" element={
                <SettingsPage 
                    data={{ transactions, investments, dividends, reconciliations, budgets, accounts, goals }}
                    setters={{ setTransactions, setInvestments, setDividends, setReconciliations, setBudgets, setAccounts, setGoals }}
                />
              } />
            </Routes>
          </div>
        </main>

        {isQuickAddOpen && (
          <GlobalTransactionModal 
            onClose={() => setIsQuickAddOpen(false)} 
            onSubmit={(data) => {
              addTransaction(data);
              setIsQuickAddOpen(false);
            }} 
          />
        )}
      </div>
    </Router>
  );
};
// ... rest of the file remains unchanged
interface NavItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ to, icon, label, onClick }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      onClick={onClick}
      className={`
        flex items-center gap-4 px-5 py-3.5 rounded-xl transition-all duration-300 group
        ${isActive 
          ? 'bg-[#a17af0]/10 border border-[#a17af0]/20' 
          : 'hover:bg-white/5 border border-transparent'}
      `}
    >
      <span className={`
        transition-colors duration-300
        ${isActive ? 'text-[#a17af0] drop-shadow-[0_0_8px_rgba(161,122,240,0.5)]' : 'text-slate-400 group-hover:text-white'}
      `}>
        {icon}
      </span>
      <span className={`
        text-lg font-semibold tracking-wide transition-colors font-rajdhani
        ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}
      `}>
        {label}
      </span>
    </Link>
  );
};

// Global Quick Add Transaction Modal
interface TransactionModalProps {
  onClose: () => void;
  onSubmit: (t: Omit<Transaction, 'id'>) => void;
}

const GlobalTransactionModal: React.FC<TransactionModalProps> = ({ onClose, onSubmit }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [category, setCategory] = useState(type === TransactionType.INCOME ? 'Fonte de Receita' : 'Alimentacao');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paid, setPaid] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      description,
      amount: parseFloat(amount),
      type,
      category,
      date,
      paid
    });
  };

  const expenseDescriptions = [
    "Cartao de credito Nubank",
    "Cartao de Credito Inter",
    "Parcela do imovel",
    "Condominio",
    "IPTU",
    "Conta de Luz",
    "Internet",
    "Academia",
    "Supermercado",
    "Farmacia",
    "Combustivel",
    "Uber",
    "Ifood",
    "Restaurante",
    "Cinema",
    "Outros gastos"
  ];

  const incomeDescriptions = [
      "Salario Mensal",
      "Adiantamento",
      "13 Salario",
      "Ferias",
      "Reembolso",
      "Pix Recebido",
      "Rendimentos Extras",
      "Venda de Item",
      "Outras receitas"
  ];

  const currentDescriptions = type === TransactionType.EXPENSE ? expenseDescriptions : incomeDescriptions;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <div className="glass-card w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-[#a17af0]/30">
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-xl font-bold text-white font-rajdhani">Lancamento Rapido</h3>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <button 
              type="button"
              onClick={() => { setType(TransactionType.INCOME); setCategory('Fonte de Receita'); }}
              className={`py-3 rounded-xl border font-bold transition-all font-rajdhani ${
                type === TransactionType.INCOME 
                ? 'bg-[#a17af0] border-[#a17af0] text-white shadow-[0_0_15px_rgba(161,122,240,0.4)]' 
                : 'bg-[#141414] border-white/10 text-slate-500 hover:border-white/20'
              }`}
            >
              Receita
            </button>
            <button 
              type="button"
              onClick={() => { setType(TransactionType.EXPENSE); setCategory('Alimentacao'); }}
              className={`py-3 rounded-xl border font-bold transition-all font-rajdhani ${
                type === TransactionType.EXPENSE 
                ? 'bg-white text-black border-white' 
                : 'bg-[#141414] border-white/10 text-slate-500 hover:border-white/20'
              }`}
            >
              Despesa
            </button>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[#a17af0] uppercase tracking-wider font-rajdhani">Descricao</label>
            <input 
              required
              list="expenses-list-global"
              className="w-full bg-[#141414] border border-white/10 p-3 rounded-xl focus:outline-none focus:border-[#a17af0] focus:ring-1 focus:ring-[#a17af0] text-white font-inter"
              placeholder="Selecione ou digite..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <datalist id="expenses-list-global">
                {currentDescriptions.map(item => (
                    <option key={item} value={item} />
                ))}
            </datalist>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#a17af0] uppercase tracking-wider font-rajdhani">Valor (R$)</label>
              <input 
                required
                type="number"
                step="0.01"
                className="w-full bg-[#141414] border border-white/10 p-3 rounded-xl focus:outline-none focus:border-[#a17af0] focus:ring-1 focus:ring-[#a17af0] text-white font-inter"
                placeholder="0,00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#a17af0] uppercase tracking-wider font-rajdhani">Data</label>
              <input 
                required
                type="date"
                className="w-full bg-[#141414] border border-white/10 p-3 rounded-xl focus:outline-none focus:border-[#a17af0] focus:ring-1 focus:ring-[#a17af0] text-white font-inter"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[#a17af0] uppercase tracking-wider font-rajdhani">Categoria</label>
            <div className="relative">
                <select 
                className="w-full bg-[#141414] border border-white/10 p-3 rounded-xl focus:outline-none focus:border-[#a17af0] focus:ring-1 focus:ring-[#a17af0] text-white appearance-none font-inter"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                >
                <option>Moradia</option>
                <option>Alimentacao</option>
                <option>Transporte</option>
                <option>Saude</option>
                <option>Lazer</option>
                <option>Educacao</option>
                <option>Investimentos</option>
                <option>Cartao de Credito</option>
                <option>Utilidades</option>
                <option>Emprestado</option>
                <option>Fonte de Receita</option>
                <option>Salario</option>
                <option>Outros</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={16} />
            </div>
          </div>
          
          <div className="flex items-center gap-2">
             <input 
                type="checkbox" 
                id="paid-check-global" 
                checked={paid} 
                onChange={e => setPaid(e.target.checked)}
                className="w-5 h-5 rounded border-white/10 bg-[#141414] text-[#a17af0] focus:ring-[#a17af0]"
             />
             <label htmlFor="paid-check-global" className="text-sm text-slate-300 font-inter select-none">
                Marcar como {type === TransactionType.INCOME ? 'Recebido' : 'Pago'}
             </label>
          </div>

          <button 
            type="submit"
            className="w-full bg-[#a17af0] hover:bg-[#8e62d4] text-white font-bold py-4 rounded-xl shadow-[0_0_20px_rgba(161,122,240,0.4)] transition-all mt-4 uppercase tracking-widest text-sm font-rajdhani"
          >
            Confirmar Registro
          </button>
        </form>
      </div>
    </div>
  );
};

export default App;
