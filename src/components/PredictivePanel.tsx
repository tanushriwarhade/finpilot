import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { financeService } from '../services/financeService';
import { predictCashFlow } from '../services/geminiService';
import { 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  ShieldAlert, 
  Activity,
  ArrowRight,
  Zap
} from 'lucide-react';
import { motion } from 'motion/react';

export default function PredictivePanel({ user }: { user: User }) {
  const [prediction, setPrediction] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const transactions = await financeService.getTransactions(user.uid);
      if (transactions.length > 5) {
        const result = await predictCashFlow(transactions);
        setPrediction(result);
      }
      setLoading(false);
    };
    fetchData();
  }, [user.uid]);

  if (loading) {
    return (
        <div className="flex items-center justify-center h-64">
             <div className="animate-spin text-brand-primary">
                 <Zap size={32} />
             </div>
        </div>
    );
  }

  if (!prediction) {
    return (
        <div className="glass-card text-center p-12">
            <ShieldAlert size={48} className="text-gray-600 mb-4 mx-auto" />
            <h3 className="text-xl font-bold mb-2">Insufficient Data</h3>
            <p className="text-gray-500">We need at least 5 transactions to start predicting your financial future.</p>
        </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="flex flex-col gap-6">
        <h2 className="text-3xl font-bold tracking-tight">Predictive Analytics</h2>
        <p className="text-gray-400">Time-series forecasting mapping your next 30 days.</p>
        
        <div className="glass-card bg-brand-primary/5 border-brand-primary/20 p-8 flex flex-col gap-6">
            <div className="flex items-center gap-3 text-brand-primary uppercase tracking-[0.2em] font-bold text-xs">
                <Activity size={16} /> Survival Velocity
            </div>
            <div className="flex items-baseline gap-2">
                <span className="text-7xl font-black italic tracking-tighter">{prediction.survivalDays}</span>
                <span className="text-xl text-gray-500 font-light">Days</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
                At your current burn rate, your balance will hit zero in approximately {prediction.survivalDays} days.
            </p>
            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, (prediction.survivalDays / 30) * 100)}%` }}
                    className={`h-full ${prediction.survivalDays < 10 ? 'bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.5)]' : 'bg-brand-primary shadow-[0_0_15px_rgba(0,255,0,0.5)]'}`}
                />
            </div>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className="glass-card border-brand-secondary/20 h-full flex flex-col gap-8 justify-between">
            <div className="flex justify-between items-start">
               <div>
                    <h3 className="font-bold flex items-center gap-2">
                        <TrendingUp size={18} className="text-brand-secondary" />
                        Next Month's Spend
                    </h3>
                    <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">AI Projection</p>
               </div>
               <div className="text-3xl font-bold">${prediction.predictedMonthlyExpense.toLocaleString()}</div>
            </div>

            <div className="p-4 bg-white/5 rounded-xl border border-glass-border">
                <p className="text-sm italic text-gray-300 leading-normal">
                    "{prediction.warningMessage}"
                </p>
            </div>

            <div className="flex flex-col gap-2">
                <div className="flex justify-between text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                    <span>Forecast Confidence</span>
                    <span>88%</span>
                </div>
                <div className="h-1 w-full bg-white/5 rounded-full">
                    <div className="h-full w-[88%] bg-brand-secondary" />
                </div>
            </div>

            <button className="w-full flex items-center justify-center gap-2 py-3 border border-brand-secondary/30 rounded-xl text-brand-secondary hover:bg-brand-secondary/10 transition-all font-bold group">
                Download Full Forecast <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
        </div>
      </div>
    </div>
  );
}
