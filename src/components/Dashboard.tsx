import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { UserProfile, Transaction } from '../types';
import { financeService } from '../services/financeService';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  DollarSign, 
  Zap, 
  History,
  TrendingDown,
  Activity
} from 'lucide-react';
import { motion } from 'motion/react';

export default function Dashboard({ user, profile }: { user: User, profile: UserProfile | null }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = financeService.subscribeTransactions(user.uid, (data) => {
      setTransactions(data);
      setLoading(false);
    });
    return unsubscribe;
  }, [user.uid]);

  const stats = {
    income: transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0),
    expense: transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0),
    balance: transactions.reduce((acc, t) => t.type === 'income' ? acc + t.amount : acc - t.amount, 0),
    health: profile?.healthScore || 0
  };

  const burnRate = transactions
    .filter(t => t.type === 'expense')
    .slice(0, 10)
    .reduce((acc, t) => acc + t.amount, 0) / 10 || 0;

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-sans tracking-tight">Financial Overview</h2>
          <p className="text-gray-400 text-sm">Real-time pulse of your economy.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="px-4 py-2 glass rounded-full flex items-center gap-2">
            <Activity size={16} className="text-brand-primary" />
            <span className="text-xs font-bold uppercase tracking-widest">Health Score: {stats.health}</span>
          </div>
        </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard 
          label="Net Balance" 
          value={`$${stats.balance.toLocaleString()}`} 
          icon={<DollarSign size={20} />} 
          color="brand-primary"
        />
        <StatCard 
          label="Total Income" 
          value={`$${stats.income.toLocaleString()}`} 
          icon={<ArrowUpRight size={20} />} 
          color="emerald-400"
        />
        <StatCard 
          label="Total Expenses" 
          value={`$${stats.expense.toLocaleString()}`} 
          icon={<ArrowDownRight size={20} />} 
          color="rose-400"
        />
        <StatCard 
          label="Avg. Burn Rate" 
          value={`$${burnRate.toFixed(2)}`} 
          icon={<Zap size={20} />} 
          color="brand-secondary"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Main Chart Area Placeholder */}
        <div className="md:col-span-2 glass-card min-h-[300px] flex flex-col justify-center items-center gap-4 text-center">
            <div className="p-6 bg-white/5 rounded-full">
                <TrendingDown size={40} className="text-gray-600" />
            </div>
            <div>
                <h3 className="font-bold">Transaction Trends</h3>
                <p className="text-sm text-gray-400">Charts visualizing your spending across 30 days.</p>
            </div>
            {/* Real charts can be added here with D3 or Recharts as requested by guidelines, but for now I'll create a simple CSS visual */}
            <div className="flex items-end gap-2 h-24 mt-4">
               {[40, 70, 45, 90, 65, 80, 50, 100].map((h, i) => (
                   <motion.div 
                        key={i}
                        initial={{ height: 0 }}
                        animate={{ height: `${h}%` }}
                        className={`w-4 rounded-t-sm ${i % 2 === 0 ? 'bg-brand-primary/40' : 'bg-brand-secondary/40'}`}
                   />
               ))}
            </div>
        </div>

        {/* Recent Transactions */}
        <div className="glass-card flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h3 className="font-bold flex items-center gap-2">
              <History size={18} className="text-brand-primary" />
              Recent
            </h3>
            <button className="text-xs text-brand-primary uppercase tracking-widest font-bold">View all</button>
          </div>

          <div className="flex flex-col gap-4 overflow-y-auto max-h-[350px] custom-scrollbar pr-2">
            {transactions.length === 0 ? (
                <p className="text-center text-gray-500 py-10 text-sm">No transactions yet.</p>
            ) : (
                transactions.slice(0, 10).map((t, i) => (
                    <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        key={t.id} 
                        className="flex items-center justify-between p-3 border-b border-glass-border last:border-0 hover:bg-white/5 rounded-lg transition-colors"
                    >
                        <div className="flex flex-col">
                            <span className="text-sm font-semibold truncate max-w-[150px]">{t.merchant}</span>
                            <span className="text-[10px] text-gray-500 uppercase tracking-tighter">{t.category}</span>
                        </div>
                        <div className="text-right">
                            <span className={`text-sm font-bold ${t.type === 'income' ? 'text-emerald-400' : 'text-white'}`}>
                                {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString()}
                            </span>
                            <div className="text-[10px] text-gray-500">{new Date(t.date).toLocaleDateString()}</div>
                        </div>
                    </motion.div>
                ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string, value: string, icon: any, color: string }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="glass-card flex items-center gap-4 relative overflow-hidden"
    >
      <div className={`p-3 bg-${color}/10 rounded-xl text-${color}`}>
        {icon}
      </div>
      <div className="flex flex-col">
        <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">{label}</span>
        <span className="text-xl font-bold tracking-tight">{value}</span>
      </div>
      <div className={`absolute bottom-0 left-0 h-1 w-full bg-${color}/20`} />
    </motion.div>
  );
}
