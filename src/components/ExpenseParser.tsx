import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { parseFinanceText } from '../services/geminiService';
import { financeService } from '../services/financeService';
import { Sparkles, Send, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function ExpenseParser({ user }: { user: User }) {
  const [text, setText] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [parsedData, setParsedData] = useState<any>(null);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleParse = async () => {
    if (!text.trim()) return;
    setIsParsing(true);
    setParsedData(null);
    setStatus('idle');
    try {
      const result = await parseFinanceText(text);
      setParsedData(result);
    } catch (err) {
      console.error(err);
      setStatus('error');
    } finally {
      setIsParsing(false);
    }
  };

  const handleConfirm = async () => {
    if (!parsedData) return;
    try {
      await financeService.addTransaction({
        userId: user.uid,
        amount: parsedData.amount,
        merchant: parsedData.merchant,
        category: parsedData.category,
        type: parsedData.type,
        date: parsedData.date,
        rawText: text,
        isAIAutoCategorized: true
      });
      setStatus('success');
      setText('');
      setParsedData(null);
      setTimeout(() => setStatus('idle'), 3000);
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight mb-2">Add Expense via AI</h2>
        <p className="text-gray-400">Paste an SMS or email snippet. Our AI will handle the rest.</p>
      </div>

      <div className="glass-card flex flex-col gap-4 relative">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g., You spent $45.00 at Starbucks on Oct 12th"
          className="w-full h-40 bg-white/5 border border-glass-border rounded-xl p-4 text-white focus:outline-none focus:border-brand-primary placeholder:text-gray-600 resize-none transition-all"
        />
        <div className="flex justify-end">
          <button
            disabled={isParsing || !text.trim()}
            onClick={handleParse}
            className="flex items-center gap-2 bg-brand-primary text-black px-6 py-3 rounded-xl font-bold hover:bg-brand-primary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isParsing ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
            {isParsing ? 'AI Parsing...' : 'Parse with AI'}
          </button>
        </div>

        <AnimatePresence>
          {status === 'success' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-xl z-20"
            >
              <CheckCircle2 size={48} className="text-brand-primary mb-2" />
              <p className="font-bold">Transaction Added!</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {parsedData && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card border-brand-primary/30"
        >
          <div className="flex items-center gap-2 mb-6 text-brand-primary">
            <CheckCircle2 size={18} />
            <span className="font-bold text-sm uppercase tracking-widest">AI Extraction Complete</span>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-8 text-sm">
            <div>
              <span className="text-gray-500 block mb-1">Merchant</span>
              <span className="font-bold text-lg">{parsedData.merchant}</span>
            </div>
            <div>
              <span className="text-gray-500 block mb-1">Amount</span>
              <span className="font-bold text-lg text-brand-primary">${parsedData.amount}</span>
            </div>
            <div>
              <span className="text-gray-500 block mb-1">Category</span>
              <span className="bg-white/10 px-3 py-1 rounded-full">{parsedData.category}</span>
            </div>
            <div>
              <span className="text-gray-500 block mb-1">Type</span>
              <span className={`capitalize font-medium ${parsedData.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                {parsedData.type}
              </span>
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleConfirm}
              className="flex-grow flex items-center justify-center gap-2 bg-white text-black py-3 rounded-xl font-bold hover:bg-gray-200 transition-all"
            >
              Confirm & Save
            </button>
            <button
              onClick={() => setParsedData(null)}
              className="px-6 py-3 border border-glass-border rounded-xl font-bold hover:bg-white/5 transition-all text-gray-400"
            >
              Dismiss
            </button>
          </div>
        </motion.div>
      )}

      {status === 'error' && (
        <div className="p-4 bg-rose-400/10 border border-rose-400/20 rounded-xl flex items-center gap-3 text-rose-400 text-sm">
          <AlertCircle size={18} />
          Failed to process. Please try again with more descriptive text.
        </div>
      )}
    </div>
  );
}
