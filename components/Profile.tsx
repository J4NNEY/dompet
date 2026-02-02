import React, { useState, useRef } from 'react';
import { UserProfile } from '../types';
import { User, Settings, Trash2, Edit, Download, Upload, AlertCircle } from 'lucide-react';

interface ProfileProps {
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onResetData: () => void;
  onExportData: () => void;
  onImportData: (file: File) => void;
}

export const Profile: React.FC<ProfileProps> = ({ 
  profile, 
  onUpdateProfile, 
  onResetData,
  onExportData,
  onImportData
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    onUpdateProfile({ ...profile, name });
    setIsEditing(false);
  };

  const handleReset = () => {
    if (window.confirm('PERINGATAN: Semua data transaksi dan tabungan akan dihapus permanen. Lanjutkan?')) {
      onResetData();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (window.confirm('PERINGATAN: Restore data akan menimpa/menggabungkan data yang ada saat ini. Pastikan file backup valid. Lanjutkan?')) {
        onImportData(file);
      }
    }
    // Reset value so same file can be selected again if needed
    if (event.target) event.target.value = '';
  };

  return (
    <div className="space-y-6 pb-24 animate-fade-in">
      {/* Header Profile */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center">
        <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-500 mb-4 relative">
          <User size={48} />
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className="absolute bottom-0 right-0 bg-indigo-600 text-white p-2 rounded-full shadow-md hover:bg-indigo-700"
          >
            <Edit size={14} />
          </button>
        </div>
        
        {isEditing ? (
          <div className="flex gap-2 w-full max-w-xs mt-2">
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
            <button 
              onClick={handleSave}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              Simpan
            </button>
          </div>
        ) : (
          <div>
             <h2 className="text-xl font-bold text-gray-800">{profile.name}</h2>
             <p className="text-sm text-gray-500">Pelajar Hebat 🎓</p>
          </div>
        )}
      </div>

      {/* Settings Options */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-50">
          <h3 className="font-bold text-gray-700 flex items-center gap-2">
            <Settings size={18} /> Pengaturan Data
          </h3>
        </div>
        
        <div className="p-2 space-y-1">
          {/* Export */}
          <button 
            onClick={onExportData}
            className="w-full flex items-center gap-3 p-3 text-left hover:bg-gray-50 rounded-lg transition-colors group"
          >
            <div className="bg-blue-100 p-2 rounded-lg text-blue-600 group-hover:bg-blue-200">
               <Download size={20} />
            </div>
            <div>
               <h4 className="font-semibold text-gray-700">Backup Data</h4>
               <p className="text-xs text-gray-400">Download data kamu agar aman</p>
            </div>
          </button>

          {/* Import */}
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center gap-3 p-3 text-left hover:bg-gray-50 rounded-lg transition-colors group"
          >
            <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600 group-hover:bg-emerald-200">
               <Upload size={20} />
            </div>
            <div>
               <h4 className="font-semibold text-gray-700">Restore Data</h4>
               <p className="text-xs text-gray-400">Upload file backup untuk memulihkan</p>
            </div>
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept=".json" 
            className="hidden" 
          />

          <div className="border-t border-gray-100 my-2"></div>

          {/* Reset */}
          <button 
            onClick={handleReset}
            className="w-full flex items-center gap-3 p-3 text-left hover:bg-red-50 rounded-lg transition-colors group"
          >
            <div className="bg-red-100 p-2 rounded-lg text-red-500 group-hover:bg-red-200">
               <Trash2 size={20} />
            </div>
            <div>
               <h4 className="font-semibold text-red-600">Reset Aplikasi</h4>
               <p className="text-xs text-red-400">Hapus semua data (Permanen)</p>
            </div>
          </button>
        </div>
      </div>

      <div className="bg-blue-50 p-4 rounded-xl flex gap-3 items-start text-blue-800 text-xs">
        <AlertCircle size={16} className="mt-0.5 shrink-0" />
        <p>
          Data tersimpan otomatis di browser ini (IndexedDB). 
          Jangan lupa rutin <strong>Backup Data</strong> jika ingin pindah perangkat atau membersihkan browser.
        </p>
      </div>

      <div className="text-center text-xs text-gray-400 pt-4">
        <p>SakuPelajar v1.1.0</p>
        <p>Dibuat dengan ❤️ untuk pelajar Indonesia</p>
      </div>
    </div>
  );
};