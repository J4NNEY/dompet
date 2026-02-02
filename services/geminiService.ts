import { GoogleGenAI } from "@google/genai";
import { Transaction, SavingsGoal, UserProfile } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeFinances = async (
  transactions: Transaction[], 
  currentBalance: number,
  savingsGoals: SavingsGoal[],
  userProfile: UserProfile
): Promise<string> => {
  if (transactions.length === 0) {
    return `Halo ${userProfile.name}! Wah, belum ada data transaksi nih. Yuk mulai catat pemasukan dan pengeluaran kamu supaya aku bisa kasih saran yang oke!`;
  }

  // Prepare data summaries
  const recentTransactions = transactions.slice(0, 50); 
  const summary = JSON.stringify(recentTransactions.map(t => ({
    type: t.type,
    amount: t.amount,
    category: t.category,
    date: t.date,
    note: t.note
  })));

  const savingsSummary = JSON.stringify(savingsGoals.map(g => ({
    title: g.title,
    current: g.currentAmount,
    target: g.targetAmount
  })));

  const prompt = `
    Kamu adalah asisten keuangan pribadi bernama "SakuBot" untuk pelajar bernama ${userProfile.name}.
    Gunakan bahasa gaul anak muda Indonesia, santai, emotikon seru, tapi tetap edukatif.
    
    Data Keuangan:
    - Saldo Saat Ini: Rp ${currentBalance}
    - Target Tabungan: ${savingsSummary}
    - Riwayat Transaksi (JSON): ${summary}
    
    Tugas:
    1. Sapa ${userProfile.name} dengan ramah.
    2. Analisis kebiasaan jajan (boros di mana?).
    3. Komentari progress tabungan (semangati kalau belum capai target).
    4. Kasih 1 tips keuangan praktis buat pelajar.
    5. Format output Markdown rapi (gunakan bold, list).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Waduh, aku lagi pusing nih hitung duitnya. Coba tanya lagi nanti ya!";
  } catch (error) {
    console.error("Error analyzing finances:", error);
    return "Maaf, fitur analisis lagi gangguan. Pastikan koneksi internet aman ya!";
  }
};