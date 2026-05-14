import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  BrainCircuit, 
  TrendingUp, 
  User as UserIcon,
  ShieldCheck,
  Calculator,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="min-h-screen bg-bg-dark text-white flex flex-col md:flex-row">
      <nav className="w-full md:w-72 border-b md:border-r border-glass-border p-6 flex flex-col gap-8 bg-black/40 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <BrainCircuit className="text-brand-primary" />
          <span className="font-bold text-xl tracking-tighter uppercase italic">FinPilot</span>
        </div>

        <div className="flex flex-col gap-2 flex-grow">
          <NavButton 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
          />
          <NavButton 
            active={activeTab === 'parser'} 
            onClick={() => setActiveTab('parser')} 
            icon={<PlusCircle size={20} />} 
            label="Add Expense" 
          />
          <NavButton 
            active={activeTab === 'insights'} 
            onClick={() => setActiveTab('insights')} 
            icon={<ShieldCheck size={20} />} 
            label="AI Insights" 
          />
          <NavButton 
            active={activeTab === 'predictions'} 
            onClick={() => setActiveTab('predictions')} 
            icon={<TrendingUp size={20} />} 
            label="Predictions" 
          />
          <NavButton 
            active={activeTab === 'simulator'} 
            onClick={() => setActiveTab('simulator')} 
            icon={<Calculator size={20} />} 
            label="What-If Simulator" 
          />
        </div>

        <div className="mt-auto border-t border-glass-border pt-4">
          <div className="flex items-center gap-3 mb-4 p-2">
            <div className="w-10 h-10 rounded-full bg-brand-primary/20 flex items-center justify-center">
              <UserIcon size={20} className="text-brand-primary" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium truncate max-w-[120px]">Frontend Preview</span>
              <span className="text-[10px] text-gray-500 uppercase tracking-widest">Sample interface</span>
            </div>
          </div>
          <button 
            className="w-full flex items-center gap-3 p-3 text-gray-400 hover:bg-white/5 rounded-lg transition-colors text-sm font-medium"
          >
            <LogOut size={16} /> Preview Mode
          </button>
        </div>
      </nav>

      <main className="flex-grow p-6 md:p-10 overflow-y-auto custom-scrollbar">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'dashboard' && <DashboardPanel />}
            {activeTab === 'parser' && <ParserPanel />}
            {activeTab === 'insights' && <InsightsPanelUI />}
            {activeTab === 'predictions' && <PredictivePanelUI />}
            {activeTab === 'simulator' && <SimulatorPanelUI />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function DashboardPanel() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Financial Overview</h2>
          <p className="text-gray-400 text-sm">Frontend-only dashboard preview with responsive layout.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <span className="px-4 py-2 bg-white/5 rounded-full text-sm text-gray-300">Updated just now</span>
          <button className="px-4 py-2 bg-brand-primary text-black rounded-xl font-semibold">Refresh</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Net Balance', value: '$24,830', color: 'text-brand-primary' },
          { label: 'Total Income', value: '$12,540', color: 'text-emerald-400' },
          { label: 'Total Expenses', value: '$6,210', color: 'text-rose-400' },
          { label: 'Health Score', value: '82', color: 'text-sky-400' },
        ].map((card) => (
          <div key={card.label} className="glass-card p-6 rounded-3xl">
            <span className={`text-xs uppercase tracking-[0.3em] font-bold ${card.color}`}>{card.label}</span>
            <p className="mt-4 text-3xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-8">
        <div className="glass-card p-8 rounded-3xl min-h-[300px]">
          <h3 className="font-bold text-xl mb-3">Expense Trends</h3>
          <p className="text-gray-400 text-sm mb-6">A clean preview of how your spending is trending this month.</p>
          <div className="grid grid-cols-4 gap-3 mt-6">
            {['Mar', 'Apr', 'May', 'Jun'].map((month) => (
              <div key={month} className="flex flex-col items-center gap-2">
                <div className="h-32 w-full bg-white/10 rounded-3xl" />
                <span className="text-xs text-gray-400">{month}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-8 rounded-3xl">
          <h3 className="font-bold text-xl mb-3">Latest Activity</h3>
          <ul className="space-y-4">
            {[
              { title: 'Paid rent', subtitle: '$1,450 • Apr 28' },
              { title: 'Salary received', subtitle: '$3,200 • Apr 25' },
              { title: 'Gym membership', subtitle: '$59 • Apr 22' },
            ].map((item) => (
              <li key={item.title} className="p-4 bg-white/5 rounded-3xl">
                <p className="font-semibold">{item.title}</p>
                <p className="text-xs text-gray-400 mt-1">{item.subtitle}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function ParserPanel() {
  return (
    <div className="glass-card p-8 rounded-3xl">
      <h2 className="text-3xl font-bold tracking-tight mb-3">Add Expense</h2>
      <p className="text-gray-400 mb-6">Responsive expense entry card with sample UI.</p>
      <textarea
        className="w-full min-h-[180px] p-4 rounded-3xl bg-white/5 border border-glass-border text-white focus:outline-none focus:border-brand-primary transition-all"
        placeholder="Enter expense details..."
        disabled
      />
      <div className="mt-6 flex flex-col sm:flex-row gap-4">
        <button className="flex-1 bg-brand-primary text-black rounded-3xl py-4 font-semibold">Parse Expense</button>
        <button className="flex-1 border border-glass-border rounded-3xl py-4 text-gray-300">Clear</button>
      </div>
    </div>
  );
}

function InsightsPanelUI() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">AI Insights</h2>
          <p className="text-gray-400 text-sm">Static insights preview for a frontend-only interface.</p>
        </div>
        <button className="py-3 px-6 bg-brand-primary text-black rounded-3xl font-semibold">Generate Insights</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          'Reduce recurring subscriptions by 10% this quarter.',
          'Shift 20% of savings into an emergency fund.',
          'Review last month’s dining out budget to cut extra spend.'
        ].map((text, index) => (
          <div key={index} className="glass-card p-6 rounded-3xl">
            <p className="text-gray-400 text-sm mb-3">Insight {index + 1}</p>
            <p className="font-semibold">{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PredictivePanelUI() {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1.2fr_0.8fr] gap-8">
      <div className="glass-card p-8 rounded-3xl">
        <h2 className="text-3xl font-bold tracking-tight mb-3">Predictive Analytics</h2>
        <p className="text-gray-400 mb-6">Frontend-only projections with responsive charts and stat cards.</p>
        <div className="grid grid-cols-2 gap-4">
          <StatCard label="Next 30 days" value="$5,400" />
          <StatCard label="Survival" value="24 days" />
        </div>
      </div>
      <div className="glass-card p-8 rounded-3xl flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-xl mb-3">Cash Flow Health</h3>
          <p className="text-gray-400 mb-6">Simulated values based on sample spending patterns.</p>
          <div className="w-full h-4 bg-white/10 rounded-full overflow-hidden mb-4">
            <div className="h-full w-[65%] bg-brand-secondary" />
          </div>
          <p className="text-xs text-gray-500 uppercase tracking-[0.3em]">Confidence 65%</p>
        </div>
        <button className="mt-6 py-3 px-6 bg-white text-black rounded-3xl font-semibold">Download Report</button>
      </div>
    </div>
  );
}

function SimulatorPanelUI() {
  return (
    <div className="glass-card p-8 rounded-3xl">
      <h2 className="text-3xl font-bold tracking-tight mb-3">What-If Simulator</h2>
      <p className="text-gray-400 mb-6">Test scenarios without backend access.</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {[
          'Buy a new laptop',
          'Cancel subscriptions',
          'Increase savings'
        ].map((item) => (
          <div key={item} className="p-4 bg-white/5 rounded-3xl text-sm">{item}</div>
        ))}
      </div>
      <button className="w-full py-4 bg-brand-primary text-black rounded-3xl font-semibold">Run Simulation</button>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass-card p-6 rounded-3xl">
      <p className="text-sm uppercase tracking-[0.3em] text-gray-400 mb-3">{label}</p>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: any; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-300 group ${
        active
          ? 'bg-brand-primary/10 text-brand-primary border border-brand-primary/20 neon-glow'
          : 'text-gray-400 hover:text-white hover:bg-white/5'
      }`}
    >
      <span className={active ? 'text-brand-primary' : 'text-gray-400 group-hover:text-white'}>{icon}</span>
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}
