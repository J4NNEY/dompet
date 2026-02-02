import React, { useState } from 'react';
import { SavingsGoal } from '../types';
import { Plus, Target, Check, Trash2, PiggyBank, X } from 'lucide-react';

interface SavingsGoalsProps {
  goals: SavingsGoal[];
  onAddGoal: (goal: SavingsGoal) => void;
  onUpdateGoal: (goal: SavingsGoal) => void;
  onDeleteGoal: (id: string) => void;
  onAddTransaction: (amount: number, categoryId: string, note: string) => void;
}

export const SavingsGoals: React.FC<SavingsGoalsProps> = ({ 
  goals, 
  onAddGoal, 
  onUpdateGoal, 
  onDeleteGoal,
  onAddTransaction 
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [newEmoji, setNewEmoji] = useState('🎒');
  
  const [activeDepositId, setActiveDepositId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState('');

  const emojis = ['🎒', '📱', '👟', '🎸', '🎮', '✈️', '🎁', '💻'];

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newTarget) return;

    const goal: SavingsGoal = {
      id: Date.now().toString(),
      title: newTitle,
      targetAmount: parseFloat(newTarget),
      currentAmount: 0,
      emoji: newEmoji
    };

    onAddGoal(goal);
    setIsAdding(false);
    setNewTitle('');
    setNewTarget('');
  };

  const handleDeposit = (e: React.FormEvent, goal: SavingsGoal) => {
    e.preventDefault();
    if (!depositAmount) return;

    const amount = parseFloat(depositAmount);
    
    // Create transaction in main history
    onAddTransaction(amount, 'saving', `Nabung untuk ${goal.title}`);
    
    // Update goal progress
    onUpdateGoal({
      ...goal,
      currentAmount: goal.currentAmount + amount
    });

    setActiveDepositId(null);
    setDepositAmount('');
  };

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-center space-x-2 mb-2 opacity-90">
          <PiggyBank size={20} />
          <span className="text-sm font-medium">Total Tabungan</span>
        </div>
        <h2 className="text-3xl font-bold">
          {formatRupiah(goals.reduce((acc, curr) => acc + curr.currentAmount, 0))}
        </h2>
        <p className="text-emerald-100 text-xs mt-2">Semangat nabung buat beli barang impian!</p>
      </div>

      <div className="flex justify-between items-center px-1">
        <h3 className="font-bold text-lg text-gray-800">Target Impian</h3>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="text-sm font-medium text-emerald-600 flex items-center gap-1 bg-emerald-50 px-3 py-1.5 rounded-full hover:bg-emerald-100 transition-colors"
        >
          <Plus size={16} /> Tambah Target
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm animate-fade-in">
          <form onSubmit={handleAddGoal} className="space-y-3">
            <div>
              <label className="text-xs text-gray-500 font-semibold uppercase">Nama Target</label>
              <input 
                type="text" 
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="Misal: Sepatu Baru"
                className="w-full border-b border-gray-200 py-2 focus:outline-none focus:border-emerald-500 font-medium"
                required
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 font-semibold uppercase">Butuh Berapa?</label>
              <input 
                type="number" 
                value={newTarget}
                onChange={e => setNewTarget(e.target.value)}
                placeholder="0"
                className="w-full border-b border-gray-200 py-2 focus:outline-none focus:border-emerald-500 font-medium"
                required
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 font-semibold uppercase mb-2 block">Pilih Ikon</label>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {emojis.map(emoji => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setNewEmoji(emoji)}
                    className={`text-2xl w-10 h-10 rounded-full flex items-center justify-center transition-all ${newEmoji === emoji ? 'bg-emerald-100 scale-110' : 'bg-gray-50 hover:bg-gray-100'}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setIsAdding(false)} className="flex-1 py-2 text-gray-500 bg-gray-100 rounded-lg text-sm font-medium">Batal</button>
              <button type="submit" className="flex-1 py-2 text-white bg-emerald-600 rounded-lg text-sm font-medium hover:bg-emerald-700">Simpan</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {goals.length === 0 && !isAdding && (
          <div className="text-center py-10 text-gray-400">
            <Target size={40} className="mx-auto mb-3 text-gray-300" />
            <p>Belum ada target tabungan.</p>
          </div>
        )}

        {goals.map(goal => {
          const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
          
          return (
            <div key={goal.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative group">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-2xl">
                    {goal.emoji}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">{goal.title}</h4>
                    <p className="text-xs text-gray-500">
                      Terkumpul: <span className="font-semibold text-emerald-600">{formatRupiah(goal.currentAmount)}</span>
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => onDeleteGoal(goal.id)}
                  className="text-gray-300 hover:text-red-400 p-1"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-100 rounded-full h-2.5 mb-2 overflow-hidden">
                <div 
                  className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-xs text-gray-500 mb-4">
                <span>{Math.round(progress)}%</span>
                <span>Target: {formatRupiah(goal.targetAmount)}</span>
              </div>

              {/* Deposit Action */}
              {activeDepositId === goal.id ? (
                <form onSubmit={(e) => handleDeposit(e, goal)} className="flex gap-2 animate-fade-in">
                  <input 
                    type="number" 
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    placeholder="Masukan jumlah..."
                    className="flex-1 border border-emerald-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-100"
                    autoFocus
                  />
                  <button 
                    type="submit"
                    className="bg-emerald-600 text-white p-2 rounded-lg hover:bg-emerald-700"
                  >
                    <Check size={18} />
                  </button>
                  <button 
                    type="button"
                    onClick={() => setActiveDepositId(null)}
                    className="bg-gray-100 text-gray-500 p-2 rounded-lg hover:bg-gray-200"
                  >
                    <X size={18} />
                  </button>
                </form>
              ) : (
                <button 
                  onClick={() => setActiveDepositId(goal.id)}
                  disabled={goal.currentAmount >= goal.targetAmount}
                  className={`w-full py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
                    goal.currentAmount >= goal.targetAmount
                    ? 'bg-green-100 text-green-700 cursor-default'
                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  }`}
                >
                  {goal.currentAmount >= goal.targetAmount ? (
                    <>
                      <Check size={16} />
                      <span>Target Tercapai! 🎉</span>
                    </>
                  ) : (
                    <>
                      <Plus size={16} />
                      <span>Nabung</span>
                    </>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};