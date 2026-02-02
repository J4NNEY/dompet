import React, { useState } from 'react';
import { Transaction } from '../types';
import { ALL_CATEGORIES } from '../constants';
import * as Icons from 'lucide-react';
import { Search, Filter, Trash2, Edit2 } from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({ transactions, onDelete, onEdit }) => {
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Filter and Sort
  const filteredTransactions = transactions
    .filter(t => {
      if (filterType !== 'all' && t.type !== filterType) return false;
      if (searchTerm && !t.note.toLowerCase().includes(searchTerm.toLowerCase()) && !t.category.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  const formatDate = (isoString: string) => {
    return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(isoString));
  };

  return (
    <div className="space-y-4 pb-24 h-full flex flex-col">
      <div className="flex items-center justify-between px-1">
        <h3 className="font-bold text-lg text-gray-800">Riwayat Transaksi</h3>
      </div>

      {/* Search and Filters */}
      <div className="space-y-3 sticky top-0 bg-gray-50 pt-2 pb-2 z-10">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
          <input 
            type="text" 
            placeholder="Cari transaksi..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <div className="flex space-x-2 overflow-x-auto scrollbar-hide">
          <button 
            onClick={() => setFilterType('all')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${filterType === 'all' ? 'bg-gray-800 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}
          >
            Semua
          </button>
          <button 
            onClick={() => setFilterType('income')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${filterType === 'income' ? 'bg-green-600 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}
          >
            Pemasukan
          </button>
          <button 
            onClick={() => setFilterType('expense')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${filterType === 'expense' ? 'bg-red-600 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}
          >
            Pengeluaran
          </button>
        </div>
      </div>

      {filteredTransactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-gray-400 flex-1">
          <Icons.Receipt size={48} className="mb-4 text-gray-300" />
          <p className="text-center">Tidak ada transaksi ditemukan.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTransactions.map((t) => {
            const category = ALL_CATEGORIES.find(c => c.id === t.category);
            const IconComponent = category && (Icons as any)[category.icon] ? (Icons as any)[category.icon] : Icons.HelpCircle;

            return (
              <div key={t.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between group relative overflow-hidden">
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-full ${category?.color || 'bg-gray-100 text-gray-500'}`}>
                    <IconComponent size={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{category?.label || t.category}</p>
                    <div className="flex flex-col">
                        <span className="text-xs text-gray-400">{formatDate(t.date)}</span>
                        {t.note && <span className="text-xs text-gray-500 italic mt-0.5">"{t.note}"</span>}
                    </div>
                  </div>
                </div>
                <div className="text-right flex flex-col items-end">
                  <p className={`font-bold ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {t.type === 'income' ? '+' : '-'} {formatRupiah(t.amount)}
                  </p>
                  
                  <div className="flex space-x-2 mt-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => onEdit(t)}
                      className="p-1.5 text-blue-400 hover:text-blue-600 hover:bg-blue-50 rounded-md"
                      title="Edit"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button 
                      onClick={() => onDelete(t.id)}
                      className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-md"
                      title="Hapus"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};