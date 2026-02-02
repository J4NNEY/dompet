import Dexie, { Table } from 'dexie';
import { Transaction, SavingsGoal, UserProfile } from './types';

export class SakuDatabase extends Dexie {
  transactions!: Table<Transaction>;
  savingsGoals!: Table<SavingsGoal>;
  profile!: Table<UserProfile & { id: string }>;

  constructor() {
    super('SakuPelajarDB');
    
    // Define tables and indexes
    // Fix: Cast 'this' to avoid TypeScript error where 'version' is not recognized on the subclass
    (this as any).version(1).stores({
      transactions: 'id, date, type, category', // Primary key and indexed props
      savingsGoals: 'id, title',
      profile: 'id' // We will store profile with a fixed ID
    });
  }

  // Helper to initialize default data if needed
  async initProfile() {
    const exists = await this.profile.get('main_user');
    if (!exists) {
      await this.profile.add({
        id: 'main_user',
        name: 'Teman'
      });
    }
  }
}

export const db = new SakuDatabase();