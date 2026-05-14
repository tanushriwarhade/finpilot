import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { UserProfile, Transaction, FinancialInsight } from '../types';
import { financeService } from '../services/financeService';
import { generateInsights } from '../services/geminiService';
import { 
  Lightbulb, 
  RefreshCw, 
  BrainCircuit, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle,
  Clock
} from 'lucide-react';
import { motion } from 'motion/react';

export default function InsightsPanel({ user, profile }: { user: User, profile: UserProfile | null }) {
  const [insights, setInsights] = useState<FinancialInsight[]>([]);
  const [loading, setLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const fetchInsights = async () => {
    const data = await financeService.getInsights(user.uid);
    setInsights(data);
  };

  useEffect(() => {
    fetchInsights();
  }, [user.uid]);

  const handleGenerate = async () => {
    setIsSyncing(true);
    try {
      const transactions = await financeService.getTransactions(user.uid);
      const newInsights = await generateInsights(transactions, profile);
      
      // Save insights to DB
      for (const msg of newInsights) {
        await financeService.addInsight({
          userId: user.uid,
          message: msg,
          type: 'advice',
          priority: 'medium',
          read: false,
          createdAt: new Date().toISOString()
        });
      }
      await fetchInsights();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">AI Insights</h2>
          <p className="text-gray-400">Personalized advice powered by FinPilot AI.</p>
        </div>
        <button 
          onClick={handleGenerate}
          disabled={isSyncing}
          className="flex items-center gap-2 p-3 glass rounded-xl hover:bg-white/10 transition-all disabled:opacity-50"
        >
          {isSyncing ? <RefreshCw size={18} className="animate-spin" /> : <BrainCircuit size={18} className="text-brand-primary" />}
          <span className="text-sm font-bold uppercase tracking-widest">{isSyncing ? 'Analyzing...' : 'Refresh Insights'}</span>
        </button>
      </div>

      <div className="flex flex-col gap-6">
        {insights.length === 0 ? (
           <div className="glass-card flex flex-col items-center justify-center p-12 text-center">
              <Lightbulb size={48} className="text-gray-600 mb-4" />
              <h3 className="font-bold text-lg mb-2">No insights yet</h3>
              <p className="text-gray-500 max-w-xs mb-6 text-sm">Click "Refresh Insights" to let AI analyze your transactions.</p>
              <button 
                onClick={handleGenerate}
                className="bg-brand-primary text-black px-8 py-3 rounded-xl font-bold"
              >
                Generate First Insights
              </button>
           </div>
        ) : (
          insights.map((insight, i) => (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              key={insight.id} 
              className={`glass-card relative overflow-hidden group border-l-4 ${
                insight.priority === 'high' ? 'border-l-rose-500' : 'border-l-brand-primary'
              }`}
            >
              <div className="flex gap-4">
                <div className="mt-1">
                  {insight.type === 'alert' ? (
                    <AlertTriangle className="text-rose-400" size={20} />
                  ) : (
                    <CheckCircle className="text-brand-primary" size={20} />
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <p className="text-lg leading-relaxed font-light">{insight.message}</p>
                  <div className="flex items-center gap-4 text-[10px] text-gray-500 uppercase tracking-widest mt-2">
                    <span className="flex items-center gap-1"><Clock size={10} /> {new Date(insight.createdAt).toLocaleDateString()}</span>
                    <span>AI Model: Gemini 3 Flash</span>
                  </div>
                </div>
              </div>
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-30 transition-opacity">
                <TrendingUp size={64} />
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
