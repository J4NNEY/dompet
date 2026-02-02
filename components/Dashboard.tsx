import React, { useMemo } from 'react';
import { Transaction, Category, UserProfile } from '../types';
import { ALL_CATEGORIES } from '../constants';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Wallet, TrendingUp, TrendingDown } from 'lucide-react';

interface DashboardProps {
  transactions: Transaction[];
  balance: number;
  userProfile: UserProfile;
}

export const Dashboard: React.FC<DashboardProps> = ({ transactions, balance, userProfile }) => {
  
  const incomeTotal = useMemo(() => 
    transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0),
  [transactions]);

  const expenseTotal = useMemo(() => 
    transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0),
  [transactions]);

  const chartData = useMemo(() => {
    const expenseMap = new Map<string, number>();
    
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const current = expenseMap.get(t.category) || 0;
        expenseMap.set(t.category, current + t.amount);
      });

    return Array.from(expenseMap.entries()).map(([catId, amount]) => {
      const category = ALL_CATEGORIES.find(c => c.id === catId);
      return {
        name: category ? category.label : catId,
        value: amount,
        color: category ? extractColorHex(category.color) : '#94a3b8' 
      };
    }).sort((a, b) => b.value - a.value); // Sort biggest expense first
  }, [transactions]);

  // Helper to approximate tailwind colors to hex for Recharts
  function extractColorHex(tailwindClass: string): string {
    if (tailwindClass.includes('orange')) return '#f97316';
    if (tailwindClass.includes('blue')) return '#3b82f6';
    if (tailwindClass.includes('yellow')) return '#eab308';
    if (tailwindClass.includes('purple')) return '#a855f7';
    if (tailwindClass.includes('pink')) return '#ec4899';
    if (tailwindClass.includes('green')) return '#22c55e';
    if (tailwindClass.includes('teal')) return '#14b8a6';
    if (tailwindClass.includes('indigo')) return '#6366f1';
    if (tailwindClass.includes('emerald')) return '#10b981';
    return '#64748b';
  }

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex justify-between items-end mb-2 px-1">
         <div>
            <p className="text-gray-500 text-xs">Halo, Selamat Datang</p>
            <h2 className="text-xl font-bold text-gray-800">{userProfile.name} 👋</h2>
         </div>
      </div>

      {/* Balance Card */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg transform transition-all hover:scale-[1.01]">
        <div className="flex items-center space-x-2 mb-2 opacity-90">
          <Wallet size={20} />
          <span className="text-sm font-medium">Sisa Uang Kamu</span>
        </div>
        <h2 className="text-4xl font-bold mb-4">{formatRupiah(balance)}</h2>
        
        <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-white/20">
          <div>
            <div className="flex items-center space-x-1 text-green-200 text-xs mb-1">
              <TrendingUp size={14} />
              <span>Pemasukan</span>
            </div>
            <p className="font-semibold text-lg">{formatRupiah(incomeTotal)}</p>
          </div>
          <div>
            <div className="flex items-center space-x-1 text-red-200 text-xs mb-1">
              <TrendingDown size={14} />
              <span>Pengeluaran</span>
            </div>
            <p className="font-semibold text-lg">{formatRupiah(expenseTotal)}</p>
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Pengeluaran Bulan Ini</h3>
        {chartData.length > 0 ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatRupiah(value)} />
                <Legend iconType="circle" layout="vertical" verticalAlign="middle" align="right" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-40 flex flex-col items-center justify-center text-gray-400">
            <div className="bg-gray-100 p-3 rounded-full mb-3">
              <TrendingDown size={24} />
            </div>
            <p className="text-sm">Belum ada pengeluaran tercatat.</p>
          </div>
        )}
      </div>
    </div>
  );
};