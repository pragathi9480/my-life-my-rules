import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Edit2,
  PiggyBank,
  Plus,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { DEFAULT_FINANCE_CATEGORIES } from '../../data/defaults';
import { FinanceTransaction } from '../../types';
import { formatShortDate, toLocalDateString, uid } from '../../utils/date';

const PIE_COLORS = ['#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#38bdf8', '#6366f1', '#f97316', '#14b8a6', '#e11d48'];

export const FinanceModule: React.FC = () => {
  const { state, updateState, pushToast } = useApp();
  const cur = state.profile.currencySymbol || '$';
  const today = toLocalDateString();
  const currentMonthPrefix = today.slice(0, 7);

  const allCategories = useMemo(
    () => Array.from(new Set([...DEFAULT_FINANCE_CATEGORIES, ...state.customFinanceCategories])),
    [state.customFinanceCategories]
  );

  // Transaction form state
  const [editingTx, setEditingTx] = useState<FinanceTransaction | null>(null);
  const [txType, setTxType] = useState<'income' | 'expense'>('expense');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState('Food');
  const [txDesc, setTxDesc] = useState('');
  const [txDate, setTxDate] = useState(today);
  const [newCategoryName, setNewCategoryName] = useState('');

  // Budget form
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [overallBudget, setOverallBudget] = useState(String(state.financeBudget.monthlyOverallBudget));
  const [savingsTarget, setSavingsTarget] = useState(String(state.financeBudget.savingsTarget));

  const saveTx = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(txAmount);
    if (isNaN(amt) || amt <= 0) {
      pushToast('Enter a valid amount', undefined, 'warning');
      return;
    }

    if (editingTx) {
      updateState((prev) => ({
        ...prev,
        transactions: prev.transactions.map((t) =>
          t.id === editingTx.id
            ? {
                ...t,
                type: txType,
                amount: amt,
                category: txType === 'income' ? 'Income' : txCategory,
                description: txDesc.trim() || txCategory,
                date: txDate,
              }
            : t
        ),
      }));
      setEditingTx(null);
      pushToast('Transaction updated', undefined, 'success');
    } else {
      const tx: FinanceTransaction = {
        id: uid('tx'),
        type: txType,
        amount: amt,
        category: txType === 'income' ? 'Income' : txCategory,
        description: txDesc.trim() || (txType === 'income' ? 'Income' : txCategory),
        date: txDate,
        createdAt: new Date().toISOString(),
      };
      updateState((prev) => ({ ...prev, transactions: [tx, ...prev.transactions] }));
      pushToast(`${txType === 'income' ? 'Income' : 'Expense'} added`, `${cur}${amt.toFixed(2)}`, 'success');
    }
    setTxAmount('');
    setTxDesc('');
  };

  const startEdit = (t: FinanceTransaction) => {
    setEditingTx(t);
    setTxType(t.type);
    setTxAmount(String(t.amount));
    setTxCategory(t.category === 'Income' ? 'Food' : t.category);
    setTxDesc(t.description);
    setTxDate(t.date);
  };

  const addCustomCategory = () => {
    const clean = newCategoryName.trim();
    if (!clean) return;
    if (!allCategories.includes(clean)) {
      updateState((prev) => ({
        ...prev,
        customFinanceCategories: [...prev.customFinanceCategories, clean],
      }));
    }
    setTxCategory(clean);
    setNewCategoryName('');
  };

  // Totals
  const totalIncome = useMemo(
    () => state.transactions.filter((t) => t.type === 'income').reduce((a, b) => a + b.amount, 0),
    [state.transactions]
  );
  const totalExpenses = useMemo(
    () => state.transactions.filter((t) => t.type === 'expense').reduce((a, b) => a + b.amount, 0),
    [state.transactions]
  );
  const balance = totalIncome - totalExpenses;

  const monthlyExpenses = useMemo(
    () =>
      state.transactions
        .filter((t) => t.type === 'expense' && t.date.startsWith(currentMonthPrefix))
        .reduce((a, b) => a + b.amount, 0),
    [state.transactions, currentMonthPrefix]
  );
  const monthlyIncome = useMemo(
    () =>
      state.transactions
        .filter((t) => t.type === 'income' && t.date.startsWith(currentMonthPrefix))
        .reduce((a, b) => a + b.amount, 0),
    [state.transactions, currentMonthPrefix]
  );

  const savingsEntries = useMemo(
    () =>
      state.transactions
        .filter((t) => t.category === 'Savings')
        .reduce((a, b) => a + b.amount, 0),
    [state.transactions]
  );

  const budgetPct =
    state.financeBudget.monthlyOverallBudget > 0
      ? Math.min(100, Math.round((monthlyExpenses / state.financeBudget.monthlyOverallBudget) * 100))
      : 0;

  // Category pie data
  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    state.transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value: Number(value.toFixed(2)) }))
      .sort((a, b) => b.value - a.value);
  }, [state.transactions]);

  // Monthly income vs expense bar chart
  const monthlyComparison = useMemo(() => {
    const map: Record<string, { month: string; income: number; expense: number }> = {};
    state.transactions.forEach((t) => {
      const m = t.date.slice(0, 7);
      if (!map[m]) map[m] = { month: m, income: 0, expense: 0 };
      if (t.type === 'income') map[m].income += t.amount;
      else map[m].expense += t.amount;
    });
    return Object.values(map).sort((a, b) => a.month.localeCompare(b.month));
  }, [state.transactions]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Personal Finance</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Track income, expenses, budgets, savings, and spending categories.
          </p>
        </div>
        <button
          onClick={() => {
            setOverallBudget(String(state.financeBudget.monthlyOverallBudget));
            setSavingsTarget(String(state.financeBudget.savingsTarget));
            setBudgetModalOpen(true);
          }}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/15 border border-white/15 self-start cursor-pointer"
        >
          Configure Monthly Budget
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            <span>TOTAL INCOME</span>
            <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-300 mt-2">
            {cur}{totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            <span>TOTAL EXPENSES</span>
            <ArrowUpRight className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-extrabold text-rose-300 mt-2">
            {cur}{totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            <span>REMAINING BALANCE</span>
            <Wallet className="w-4 h-4 text-indigo-300" />
          </div>
          <div className={`text-2xl font-extrabold mt-2 ${balance >= 0 ? 'text-white' : 'text-rose-400'}`}>
            {cur}{balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            <span>SAVINGS TRACKED</span>
            <PiggyBank className="w-4 h-4 text-amber-300" />
          </div>
          <div className="text-2xl font-extrabold text-amber-300 mt-2">
            {cur}{savingsEntries.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] mt-1" style={{ color: 'var(--text-muted)' }}>
            Target: {cur}{state.financeBudget.savingsTarget}/mo
          </div>
        </div>
      </div>

      {/* Monthly Budget Bar */}
      <div className="glass-card rounded-2xl p-5 space-y-2.5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-bold">This Month&apos;s Budget ({currentMonthPrefix})</span>
          <span>
            <strong>{cur}{monthlyExpenses.toFixed(2)}</strong> / {cur}{state.financeBudget.monthlyOverallBudget.toFixed(2)} ({budgetPct}%)
          </span>
        </div>
        <div className="h-3 rounded-full bg-white/10 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              monthlyExpenses > state.financeBudget.monthlyOverallBudget
                ? 'bg-rose-500'
                : 'bg-gradient-to-r from-emerald-400 to-indigo-500'
            }`}
            style={{ width: `${budgetPct}%` }}
          />
        </div>
        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Monthly income logged: {cur}{monthlyIncome.toFixed(2)} • Monthly net: {cur}{(monthlyIncome - monthlyExpenses).toFixed(2)}
        </div>
      </div>

      {/* Add Transaction + Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base">
              {editingTx ? 'Edit Transaction' : 'Add Transaction'}
            </h3>
            {editingTx && (
              <button
                onClick={() => {
                  setEditingTx(null);
                  setTxAmount('');
                  setTxDesc('');
                }}
                className="text-xs text-rose-300 cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={saveTx} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {(['expense', 'income'] as const).map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => setTxType(t)}
                  className={`py-2 rounded-xl text-xs font-bold capitalize border cursor-pointer ${
                    txType === t
                      ? t === 'income'
                        ? 'bg-emerald-500/30 border-emerald-400 text-emerald-200'
                        : 'bg-rose-500/30 border-rose-400 text-rose-200'
                      : 'bg-white/5 border-white/10 text-[var(--text-secondary)]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <input
              type="number"
              step="0.01"
              required
              value={txAmount}
              onChange={(e) => setTxAmount(e.target.value)}
              placeholder={`Amount (${cur})`}
              className="input-field w-full text-sm"
            />

            {txType === 'expense' && (
              <div className="space-y-2">
                <select
                  value={txCategory}
                  onChange={(e) => setTxCategory(e.target.value)}
                  className="input-field w-full text-xs"
                >
                  {allCategories.map((c) => (
                    <option key={c} value={c} className="bg-slate-900">
                      {c}
                    </option>
                  ))}
                </select>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="New custom category..."
                    className="input-field text-xs flex-1 py-1.5"
                  />
                  <button
                    type="button"
                    onClick={addCustomCategory}
                    className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-semibold cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              </div>
            )}

            <input
              type="text"
              value={txDesc}
              onChange={(e) => setTxDesc(e.target.value)}
              placeholder="Description (e.g., Groceries, Stipend)"
              className="input-field w-full text-xs"
            />

            <input
              type="date"
              value={txDate}
              onChange={(e) => setTxDate(e.target.value)}
              className="input-field w-full text-xs"
            />

            <button type="submit" className="accent-btn w-full py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
              <Plus className="w-4 h-4" />
              {editingTx ? 'Update Transaction' : `Record ${txType}`}
            </button>
          </form>
        </div>

        {/* Category Breakdown & Monthly Comparison */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="glass-card rounded-2xl p-5 flex flex-col">
            <h3 className="font-bold text-base mb-2">Category Spending</h3>
            {categoryData.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-xs p-6" style={{ color: 'var(--text-muted)' }}>
                Log expenses to view category breakdown.
              </div>
            ) : (
              <>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={42}
                        outerRadius={72}
                        paddingAngle={3}
                      >
                        {categoryData.map((_, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          border: '1px solid rgba(255,255,255,0.15)',
                          borderRadius: '12px',
                          fontSize: '12px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1 mt-2">
                  {categoryData.slice(0, 5).map((c, idx) => (
                    <div key={c.name} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                        />
                        {c.name}
                      </span>
                      <span className="font-bold">{cur}{c.value.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="glass-card rounded-2xl p-5 flex flex-col">
            <h3 className="font-bold text-base mb-2">Monthly Summary</h3>
            {monthlyComparison.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-xs p-6" style={{ color: 'var(--text-muted)' }}>
                Add income or expenses to compare monthly cashflow.
              </div>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyComparison}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        border: '1px solid rgba(255,255,255,0.15)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expense" name="Expense" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Transaction Ledger */}
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <h3 className="font-bold text-base">Recent Transactions</h3>
        {state.transactions.length === 0 ? (
          <p className="text-xs p-4 rounded-xl bg-white/5" style={{ color: 'var(--text-muted)' }}>
            No transactions recorded yet.
          </p>
        ) : (
          <div className="space-y-2">
            {state.transactions.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 gap-3"
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate">{t.description}</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {t.category} • {formatShortDate(t.date)}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`font-extrabold text-sm ${
                      t.type === 'income' ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {t.type === 'income' ? '+' : '-'}{cur}{t.amount.toFixed(2)}
                  </span>
                  <button onClick={() => startEdit(t)} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        transactions: prev.transactions.filter((x) => x.id !== t.id),
                      }))
                    }
                    className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {budgetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
          <div className="glass-strong rounded-2xl max-w-sm w-full p-6 border border-white/15 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">Monthly Budget Settings</h3>
              <button onClick={() => setBudgetModalOpen(false)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Monthly Spending Limit ({cur})</label>
                <input
                  type="number"
                  min={1}
                  value={overallBudget}
                  onChange={(e) => setOverallBudget(e.target.value)}
                  className="input-field w-full text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Monthly Savings Target ({cur})</label>
                <input
                  type="number"
                  min={0}
                  value={savingsTarget}
                  onChange={(e) => setSavingsTarget(e.target.value)}
                  className="input-field w-full text-sm"
                />
              </div>
              <button
                onClick={() => {
                  updateState((prev) => ({
                    ...prev,
                    financeBudget: {
                      ...prev.financeBudget,
                      monthlyOverallBudget: Math.max(1, parseFloat(overallBudget) || 1500),
                      savingsTarget: Math.max(0, parseFloat(savingsTarget) || 0),
                    },
                  }));
                  setBudgetModalOpen(false);
                  pushToast('Budget updated', undefined, 'success');
                }}
                className="accent-btn w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer"
              >
                Save Budget
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
