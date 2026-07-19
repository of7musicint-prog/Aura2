export interface InviteCode {
  code: string;
  description: string;
  createdAt: string;
  expiresAt: string | null; // ISO string or null
  maxUses: number;
  usesRemaining: number;
  status: 'active' | 'expired' | 'depleted' | 'disabled';
  createdBy: string;
  referredUserId: string | null; // referred user ID if belongs to a user
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string; // Contact phone number
  registrationDate: string;
  codeUsed: string;
  device: string;
  browser: string;
  ip: string;
  role: 'admin' | 'user' | 'blocked';
  balance: number; // User account balance
  password?: string; // Master password for user login
  hashrate?: number; // Allocated mining power in TH/s
  minedBalance?: number; // Accumulated mining earnings in USD
  miningActive?: boolean; // Whether the cloud miner is running
  planActive?: boolean; // Whether the cloud mining plan is currently active
  lastMiningUpdate?: string; // Timestamp of last state check
}

export interface SystemLog {
  id: string;
  timestamp: string;
  action: string;
  details: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  priority: 'normal' | 'important' | 'urgent';
  active: boolean;
  createdAt: string;
}

export interface ProfitabilitySettings {
  valuePerTh: number;
  dailyProfitability: number;
  monthlyProfitability: number;
  platformFee: number;
  difficultyAdjustment: number;
  blockReward: number;
  displayCurrency: string;
}

