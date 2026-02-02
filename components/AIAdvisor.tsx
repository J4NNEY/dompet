import React, { useState } from 'react';
import { Transaction, SavingsGoal, UserProfile } from '../types';
import { analyzeFinances } from '../services/geminiService';
import { Bot, Sparkles, RefreshCcw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface AIAdvisorProps {
  transactions: Transaction[];
  balance: number;
  savingsGoals: SavingsGoal[];
  userProfile: UserProfile;
}

export const AIAdvisor: React.FC<AIAdvisorProps> = ({ transactions, balance, savingsGoals, userProfile }) => {
  const [advice, setAdvice] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleAnalyze = async () => {
    setLoading(true);
    const result = await analyzeFinances(transactions, balance, savingsGoals, userProfile);
    setAdvice(result);
    setLoading(false);
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center space-x-3 mb-4">
          <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
             <Bot size={28} className="text-white" />
          </div>
          <h2 className="text-xl font-bold">Halo, {userProfile.name}!</h2>
        </div>
        <p className="text-indigo-100 text-sm mb-6 leading-relaxed">
          Aku siap bantuin kamu analisis pengeluaran dan kasih strategi biar target tabungan {savingsGoals.length > 0 ? `"${savingsGoals[0].title}"` : ''} cepat tercapai!
        </p>
        
        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="w-full bg-white text-indigo-600 font-bold py-3 px-4 rounded-xl shadow-lg transition-transform active:scale-[0.98] disabled:opacity-70 disabled:scale-100 flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <RefreshCcw size={18} className="animate-spin" />
              <span>Sedang Mikir...</span>
            </>
          ) : (
            <>
              <Sparkles size={18} />
              <span>Minta Saran AI</span>
            </>
          )}
        </button>
      </div>

      {advice && (
        <div className="bg-white rounded-xl shadow-md border border-indigo-100 overflow-hidden animate-fade-in">
          <div className="bg-indigo-50 px-4 py-3 border-b border-indigo-100 flex items-center space-x-2">
            <Sparkles size={16} className="text-indigo-500" />
            <span className="text-sm font-bold text-indigo-700">Analisis SakuBot</span>
          </div>
          <div className="p-5 prose prose-indigo prose-sm max-w-none text-gray-700">
             <ReactMarkdown>{advice}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
};