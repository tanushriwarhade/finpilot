import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { simulateScenario } from '../services/geminiService';
import { financeService } from '../services/financeService';
import { 
  Calculator, 
  Sparkles, 
  ArrowRight, 
  AlertCircle, 
  CheckCircle,
  HelpCircle,
  Target
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function WhatIfSimulator({ user }: { user: User }) {
  const [scenario, setScenario] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleSimulate = async () => {
    if (!scenario.trim()) return;
    setIsSimulating(true);
    setResult(null);
    try {
      const transactions = await financeService.getTransactions(user.uid);
      const output = await simulateScenario(transactions, scenario);
      setResult(output);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight mb-2">What-If Simulation Engine</h2>
        <p className="text-gray-400">Simulate major purchases or saving strategies before you commit.</p>
      </div>

      <div className="glass-card">
        <div className="flex items-center gap-2 mb-4 text-xs font-bold uppercase tracking-widest text-brand-secondary">
          <Sparkles size={14} /> Intelligence Input
        </div>
        <textarea
          value={scenario}
          onChange={(e) => setScenario(e.target.value)}
          placeholder="e.g., What happens if I buy a $2,000 laptop and cut dining out by 50% for 3 months?"
          className="w-full h-32 bg-white/5 border border-glass-border rounded-xl p-4 text-white focus:outline-none focus:border-brand-secondary placeholder:text-gray-600 resize-none mb-4 transition-all"
        />
        <button
          disabled={isSimulating || !scenario.trim()}
          onClick={handleSimulate}
          className="w-full flex items-center justify-center gap-2 bg-brand-secondary text-black py-4 rounded-xl font-bold hover:bg-brand-secondary/80 disabled:opacity-50 transition-all shadow-[0_0_20px_rgba(0,209,255,0.2)]"
        >
          {isSimulating ? (
            <span className="flex items-center gap-2">Running Simulation...</span>
          ) : (
            <>Start Simulation <ArrowRight size={18} /></>
          )}
        </button>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <div className="md:col-span-1 glass-card flex flex-col items-center justify-center text-center gap-4 bg-brand-secondary/5 border-brand-secondary/20">
                <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Impact Score</div>
                <div className={`text-7xl font-black italic tracking-tighter ${result.impactScore > 0 ? 'text-brand-primary' : 'text-rose-500'}`}>
                    {result.impactScore > 0 ? '+' : ''}{result.impactScore}
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Target size={12} /> Target: Long-term health
                </div>
            </div>

            <div className="md:col-span-2 glass-card flex flex-col gap-6">
                <div>
                    <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                        <CheckCircle size={18} className="text-brand-primary" />
                        AI Summary
                    </h3>
                    <p className="text-gray-300 leading-relaxed text-sm">{result.summary}</p>
                </div>
                
                <div className="p-4 bg-white/5 rounded-xl border border-glass-border">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-brand-secondary mb-2 flex items-center gap-2">
                        <Calculator size={14} /> Recommendation
                    </h4>
                    <p className="text-sm text-gray-400 italic">"{result.recommendation}"</p>
                </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!result && !isSimulating && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-6 border border-glass-border rounded-2xl flex flex-col gap-2 hover:bg-white/5 transition-colors cursor-pointer group">
                <HelpCircle size={20} className="text-brand-primary group-hover:scale-110 transition-transform" />
                <h4 className="font-bold">Buying a Car?</h4>
                <p className="text-xs text-gray-500">"Simulate a $15,000 car purchase with a $300 monthly payment."</p>
            </div>
            <div className="p-6 border border-glass-border rounded-2xl flex flex-col gap-2 hover:bg-white/5 transition-colors cursor-pointer group">
                <Target size={20} className="text-brand-secondary group-hover:scale-110 transition-transform" />
                <h4 className="font-bold">Subscription Audit?</h4>
                <p className="text-xs text-gray-500">"What if I cancel all subscriptions totaling $150/mo?"</p>
            </div>
        </div>
      )}
    </div>
  );
}
