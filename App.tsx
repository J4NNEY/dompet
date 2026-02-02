import React, { useState, useEffect } from 'react';
import { Dashboard } from './components/Dashboard';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import { AIAdvisor } from './components/AIAdvisor';
import { SavingsGoals } from './components/SavingsGoals';
import { Profile } from './components/Profile';
import { Transaction, SavingsGoal, UserProfile } from './types';
import { LayoutDashboard, PlusCircle, History, Bot, User, PiggyBank, Loader2 } from 'lucide-react';
import { db } from './db';

const App: React.FC = () => {
  // --- State ---
  const [activeTab, setActiveTab] = useState<'home' | 'add' | 'history' | 'advisor' | 'savings' | 'profile'>('home');
  const [isLoading, setIsLoading] = useState(true);
  
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>({ name: 'Teman' });

  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // --- Data Fetching (Load from DB) ---
  const refreshData = async () => {
    try {
      await db.initProfile();
      
      const [txs, goals, profile] = await Promise.all([
        db.transactions.toArray(),
        db.savingsGoals.toArray(),
        db.profile.get('main_user')
      ]);

      setTransactions(txs || []);
      setSavingsGoals(goals || []);
      if (profile) setUserProfile(profile);
    } catch (error) {
      console.error("Failed to load database:", error);
    }
  };

  useEffect(() => {
    const init = async () => {
      await refreshData();
      setIsLoading(false);
    };
    init();
  }, []);

  // --- Handlers: Transaction ---
  const handleAddTransaction = async (transaction: Transaction) => {
    try {
      await db.transactions.add(transaction);
      setTransactions((prev) => [...prev, transaction]);
      setActiveTab('home'); 
    } catch (error) {
      console.error("Failed to add transaction", error);
    }
  };

  const handleEditTransaction = async (transaction: Transaction) => {
    try {
      await db.transactions.put(transaction); // 'put' updates if exists
      setTransactions((prev) => prev.map(t => t.id === transaction.id ? transaction : t));
      setEditingTransaction(null);
      setActiveTab('history');
    } catch (error) {
      console.error("Failed to update transaction", error);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (window.confirm('Yakin mau hapus transaksi ini?')) {
      try {
        await db.transactions.delete(id);
        setTransactions((prev) => prev.filter(t => t.id !== id));
      } catch (error) {
        console.error("Failed to delete transaction", error);
      }
    }
  };

  const openEditMode = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setActiveTab('add');
  };

  // --- Handlers: Savings ---
  const handleAddGoal = async (goal: SavingsGoal) => {
    try {
      await db.savingsGoals.add(goal);
      setSavingsGoals(prev => [...prev, goal]);
    } catch (error) {
      console.error("Failed to add goal", error);
    }
  };

  const handleUpdateGoal = async (updatedGoal: SavingsGoal) => {
    try {
      await db.savingsGoals.put(updatedGoal);
      setSavingsGoals(prev => prev.map(g => g.id === updatedGoal.id ? updatedGoal : g));
    } catch (error) {
      console.error("Failed to update goal", error);
    }
  };

  const handleDeleteGoal = async (id: string) => {
    if (window.confirm('Hapus target tabungan ini?')) {
      try {
        await db.savingsGoals.delete(id);
        setSavingsGoals(prev => prev.filter(g => g.id !== id));
      } catch (error) {
        console.error("Failed to delete goal", error);
      }
    }
  };

  const handleAddSavingTransaction = async (amount: number, categoryId: string, note: string) => {
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      amount,
      type: 'expense',
      category: categoryId,
      note,
      date: new Date().toISOString()
    };
    
    // Reuse the add transaction logic
    await handleAddTransaction(newTransaction);
  };

  // --- Handlers: Profile & Data Management ---
  const handleUpdateProfile = async (newProfile: UserProfile) => {
    try {
      const profileToSave = { ...newProfile, id: 'main_user' };
      await db.profile.put(profileToSave);
      setUserProfile(newProfile);
    } catch (error) {
      console.error("Failed to update profile", error);
    }
  };

  const handleResetData = async () => {
    try {
      await db.transactions.clear();
      await db.savingsGoals.clear();
      setTransactions([]);
      setSavingsGoals([]);
      setActiveTab('home');
      alert("Data berhasil direset.");
    } catch (error) {
      console.error("Failed to reset data", error);
      alert("Gagal mereset data.");
    }
  };

  const handleExportData = async () => {
    try {
      const exportData = {
        transactions,
        savingsGoals,
        userProfile,
        exportDate: new Date().toISOString(),
        version: "1.0"
      };

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportData));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", `SakuPelajar_Backup_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchorNode); // required for firefox
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
    } catch (error) {
      console.error("Export failed", error);
      alert("Gagal melakukan backup data.");
    }
  };

  const handleImportData = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        
        if (!json.transactions || !json.savingsGoals) {
          throw new Error("Format file tidak valid");
        }

        setIsLoading(true);
        
        // Use a transaction to ensure integrity
        await db.transaction('rw', db.transactions, db.savingsGoals, db.profile, async () => {
          // Clear existing data (Policy: Replace strategy)
          await db.transactions.clear();
          await db.savingsGoals.clear();
          
          // Bulk add new data
          if (json.transactions.length > 0) await db.transactions.bulkAdd(json.transactions);
          if (json.savingsGoals.length > 0) await db.savingsGoals.bulkAdd(json.savingsGoals);
          if (json.userProfile) await db.profile.put({ ...json.userProfile, id: 'main_user' });
        });

        await refreshData();
        alert("Data berhasil dipulihkan!");
      } catch (error) {
        console.error("Import failed", error);
        alert("Gagal memulihkan data. Pastikan file JSON valid.");
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsText(file);
  };

  // Calculate Balance
  const balance = transactions.reduce((acc, curr) => {
    return curr.type === 'income' ? acc + curr.amount : acc - curr.amount;
  }, 0);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600 mb-4" size={40} />
        <p className="text-gray-500 font-medium">Memuat data dompet...</p>
      </div>
    );
  }

  // --- Render ---
  return (
    <div className="min-h-screen bg-gray-50 flex justify-center">
      <div className="w-full max-w-md bg-white min-h-screen shadow-2xl relative flex flex-col">
        
        {/* Header */}
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-extrabold text-indigo-600 tracking-tight">SakuPelajar</h1>
          </div>
          <button 
            onClick={() => setActiveTab('profile')}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${activeTab === 'profile' ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'}`}
          >
            <User size={18} />
          </button>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-6 overflow-y-auto scrollbar-hide">
          {activeTab === 'home' && (
            <div className="animate-fade-in">
              <Dashboard transactions={transactions} balance={balance} userProfile={userProfile} />
            </div>
          )}

          {activeTab === 'add' && (
            <div className="animate-fade-in h-full">
              <TransactionForm 
                onAdd={handleAddTransaction} 
                onEdit={handleEditTransaction}
                onClose={() => {
                  setEditingTransaction(null);
                  setActiveTab('home');
                }} 
                initialData={editingTransaction}
              />
            </div>
          )}

          {activeTab === 'history' && (
             <div className="animate-fade-in h-full">
                <TransactionList 
                  transactions={transactions} 
                  onDelete={handleDeleteTransaction} 
                  onEdit={openEditMode}
                />
             </div>
          )}

          {activeTab === 'savings' && (
             <div className="animate-fade-in">
                <SavingsGoals 
                  goals={savingsGoals}
                  onAddGoal={handleAddGoal}
                  onUpdateGoal={handleUpdateGoal}
                  onDeleteGoal={handleDeleteGoal}
                  onAddTransaction={handleAddSavingTransaction}
                />
             </div>
          )}

          {activeTab === 'advisor' && (
             <div className="animate-fade-in">
                <AIAdvisor 
                  transactions={transactions} 
                  balance={balance} 
                  savingsGoals={savingsGoals}
                  userProfile={userProfile}
                />
             </div>
          )}

          {activeTab === 'profile' && (
            <Profile 
              profile={userProfile}
              onUpdateProfile={handleUpdateProfile}
              onResetData={handleResetData}
              onExportData={handleExportData}
              onImportData={handleImportData}
            />
          )}
        </main>

        {/* Bottom Navigation */}
        <nav className="sticky bottom-0 bg-white border-t border-gray-100 pb-safe pt-2 px-4 z-20">
          <div className="flex justify-between items-end pb-4">
            <button 
              onClick={() => setActiveTab('home')}
              className={`flex flex-col items-center space-y-1 w-14 transition-colors ${activeTab === 'home' ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <LayoutDashboard size={22} strokeWidth={activeTab === 'home' ? 2.5 : 2} />
              <span className="text-[10px] font-medium">Beranda</span>
            </button>

            <button 
              onClick={() => setActiveTab('history')}
              className={`flex flex-col items-center space-y-1 w-14 transition-colors ${activeTab === 'history' ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <History size={22} strokeWidth={activeTab === 'history' ? 2.5 : 2} />
              <span className="text-[10px] font-medium">Riwayat</span>
            </button>

            {/* Floating Action Button (FAB) for Add */}
            <div className="relative -top-6 px-2">
              <button 
                onClick={() => {
                  setEditingTransaction(null);
                  setActiveTab('add');
                }}
                className="bg-indigo-600 text-white p-4 rounded-full shadow-lg shadow-indigo-300 transform transition-transform hover:scale-105 active:scale-95 flex items-center justify-center"
              >
                <PlusCircle size={28} />
              </button>
            </div>

            <button 
              onClick={() => setActiveTab('savings')}
              className={`flex flex-col items-center space-y-1 w-14 transition-colors ${activeTab === 'savings' ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <PiggyBank size={22} strokeWidth={activeTab === 'savings' ? 2.5 : 2} />
              <span className="text-[10px] font-medium">Tabungan</span>
            </button>

            <button 
              onClick={() => setActiveTab('advisor')}
              className={`flex flex-col items-center space-y-1 w-14 transition-colors ${activeTab === 'advisor' ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <Bot size={22} strokeWidth={activeTab === 'advisor' ? 2.5 : 2} />
              <span className="text-[10px] font-medium">AI Saran</span>
            </button>
          </div>
        </nav>

      </div>
      
      {/* Global Styles */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.3s ease-out forwards;
        }
        .pb-safe {
          padding-bottom: env(safe-area-inset-bottom, 1rem);
        }
        /* Hide scrollbar for Chrome, Safari and Opera */
        .scrollbar-hide::-webkit-scrollbar {
            display: none;
        }
        /* Hide scrollbar for IE, Edge and Firefox */
        .scrollbar-hide {
            -ms-overflow-style: none;  /* IE and Edge */
            scrollbar-width: none;  /* Firefox */
        }
      `}</style>
    </div>
  );
};

export default App;