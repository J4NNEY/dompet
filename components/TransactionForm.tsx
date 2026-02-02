import React, { useState, useEffect } from 'react';
import { Transaction, TransactionType } from '../types';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants';
import { ArrowDownCircle, ArrowUpCircle, Save, X } from 'lucide-react';

interface TransactionFormProps {
  onAdd: (transaction: Transaction) => void;
  onEdit: (transaction: Transaction) => void;
  onClose: () => void;
  initialData?: Transaction | null;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ onAdd, onEdit, onClose, initialData }) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    if (initialData) {
      setType(initialData.type);
      setAmount(initialData.amount.toString());
      setCategory(initialData.category);
      setNote(initialData.note);
      setDate(initialData.date.split('T')[0]);
    }
  }, [initialData]);

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !category) return;

    const transactionData: Transaction = {
      id: initialData ? initialData.id : Date.now().toString(),
      amount: parseFloat(amount),
      type,
      category,
      note,
      date: new Date(date).toISOString(),
    };

    if (initialData) {
      onEdit(transactionData);
    } else {
      onAdd(transactionData);
    }
    onClose();
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden h-full flex flex-col">
      <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
        <h3 className="font-bold text-gray-800">{initialData ? 'Edit Transaksi' : 'Catat Transaksi Baru'}</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          <X size={20} />
        </button>
      </div>
      
      <form onSubmit={handleSubmit} className="p-5 space-y-5 flex-1 overflow-y-auto">
        {/* Type Switcher */}
        <div className="grid grid-cols-2 gap-3 p-1 bg-gray-100 rounded-lg">
          <button
            type="button"
            onClick={() => { setType('expense'); setCategory(''); }}
            className={`flex items-center justify-center space-x-2 py-2.5 rounded-md text-sm font-medium transition-all ${
              type === 'expense' 
                ? 'bg-white text-red-600 shadow-sm' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <ArrowDownCircle size={18} />
            <span>Pengeluaran</span>
          </button>
          <button
            type="button"
            onClick={() => { setType('income'); setCategory(''); }}
            className={`flex items-center justify-center space-x-2 py-2.5 rounded-md text-sm font-medium transition-all ${
              type === 'income' 
                ? 'bg-white text-green-600 shadow-sm' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <ArrowUpCircle size={18} />
            <span>Pemasukan</span>
          </button>
        </div>

        {/* Amount */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Jumlah (Rp)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full text-2xl font-bold text-gray-800 placeholder-gray-300 border-b-2 border-gray-200 focus:border-indigo-500 outline-none py-2 bg-transparent transition-colors"
            placeholder="0"
            required
            min="1"
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Kategori</label>
          <div className="grid grid-cols-3 gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`py-2 px-1 text-xs rounded-lg border flex flex-col items-center justify-center gap-1 transition-all ${
                  category === cat.id
                    ? `${cat.color.split(' ')[0]} border-transparent ring-2 ring-offset-1 ring-indigo-500 font-bold`
                    : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Date */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Tanggal</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full p-3 bg-gray-50 rounded-lg text-sm text-gray-700 outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        {/* Note */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Catatan (Opsional)</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Contoh: Beli Bakso Pak Edi"
            className="w-full p-3 bg-gray-50 rounded-lg text-sm text-gray-700 outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-indigo-200 transition-all active:scale-[0.98] flex items-center justify-center space-x-2"
        >
          <Save size={20} />
          <span>{initialData ? 'Update Transaksi' : 'Simpan Transaksi'}</span>
        </button>
      </form>
    </div>
  );
};