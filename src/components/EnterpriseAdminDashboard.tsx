import React, { useState, useEffect } from "react";
import { 
  Search, Plus, Copy, Check, Edit, Trash2, Eye, Unlock, Lock, Mail, MessageSquare, 
  Globe, Users, ShieldAlert, ShieldCheck, KeyRound, QrCode, FileText, BarChart2, 
  Wrench, Megaphone, Settings, LogOut, RefreshCw, Smartphone, Laptop, Coins, 
  CheckCircle2, TrendingUp, SlidersHorizontal, ArrowUpRight, ArrowDownRight, 
  Activity, Cpu, HardDrive, Network, Database, Shield, AlertTriangle, ArrowLeft
} from "lucide-react";

interface EnterpriseAdminDashboardProps {
  users: any[];
  setUsers: React.Dispatch<React.SetStateAction<any[]>>;
  codes: any[];
  setCodes: React.Dispatch<React.SetStateAction<any[]>>;
  activationCodes: any[];
  setActivationCodes: React.Dispatch<React.SetStateAction<any[]>>;
  logs: any[];
  setLogs: React.Dispatch<React.SetStateAction<any[]>>;
  stats: any;
  setStats: React.Dispatch<React.SetStateAction<any>>;
  allAnnouncements: any[];
  setAllAnnouncements: React.Dispatch<React.SetStateAction<any[]>>;
  adminSuggestions: any[];
  setAdminSuggestions: React.Dispatch<React.SetStateAction<any[]>>;
  adminSupportMessages: any[];
  setAdminSupportMessages: React.Dispatch<React.SetStateAction<any[]>>;
  languagesList: any[];
  setLanguagesList: React.Dispatch<React.SetStateAction<any[]>>;
  fetchAdminData: () => Promise<void>;
  adminFetch: (url: string, options?: RequestInit) => Promise<Response>;
  t: (key: string) => string;
  handleAdminLogout: () => void;
  onImpersonate: (user: any) => void;
}

export default function EnterpriseAdminDashboard({
  users, setUsers,
  codes, setCodes,
  activationCodes, setActivationCodes,
  logs, setLogs,
  stats, setStats,
  allAnnouncements, setAllAnnouncements,
  adminSuggestions, setAdminSuggestions,
  adminSupportMessages, setAdminSupportMessages,
  languagesList, setLanguagesList,
  fetchAdminData, adminFetch, t,
  handleAdminLogout, onImpersonate
}: EnterpriseAdminDashboardProps) {
  
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  // Search & Filter state (declared early for history tracking)
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [showCreateUser, setShowCreateUser] = useState(false);

  // Admin Navigation History System
  const [adminHistory, setAdminHistory] = useState<Array<{ tab: string; subview?: string }>>([]);
  const isNavigatingAdmin = React.useRef(false);

  useEffect(() => {
    if (isNavigatingAdmin.current) {
      isNavigatingAdmin.current = false;
      return;
    }
    setAdminHistory(prev => {
      const last = prev[prev.length - 1];
      const subview = editingUser ? 'edit-user' : showCreateUser ? 'create-user' : undefined;
      if (last && last.tab === activeTab && last.subview === subview) {
        return prev;
      }
      return [...prev, { tab: activeTab, subview }];
    });
  }, [activeTab, editingUser, showCreateUser]);

  const handleAdminBack = () => {
    if (editingUser) {
      setEditingUser(null);
    } else if (showCreateUser) {
      setShowCreateUser(false);
    } else if (adminHistory.length > 1) {
      const target = adminHistory[adminHistory.length - 2];
      isNavigatingAdmin.current = true;
      setAdminHistory(prev => prev.slice(0, -1));
      setActiveTab(target.tab);
      if (target.subview === 'edit-user') {
        // reset if needed
      } else {
        setEditingUser(null);
        setShowCreateUser(false);
      }
    } else {
      if (activeTab !== 'dashboard') {
        isNavigatingAdmin.current = true;
        setActiveTab('dashboard');
      }
    }
  };

  const getAdminTabLabel = (tab: string) => {
    switch (tab) {
      case 'dashboard': return "Métricas Panel";
      case 'users': return "Control Socios";
      case 'plans': return "Gestión de Planes";
      case 'payments': return "Pagos Criptográficos";
      case 'wallets': return "Administrar Wallets";
      case 'withdrawals': return "Retiros Pendientes";
      case 'referrals': return "Árbol de Referidos";
      case 'financial': return "Finanzas Globales";
      case 'reports': return "Auditoría de Nodos";
      case 'notifications': return "Anuncios y Alertas";
      case 'roles': return "Seguridad de Roles";
      case 'languages': return "Multi-Lenguaje";
      default: return tab;
    }
  };

  // Real-time server resource simulations
  const [sysCpu, setSysCpu] = useState(24);
  const [sysRam, setSysRam] = useState(38);
  const [sysTraffic, setSysTraffic] = useState(1.4);
  const [sysLatency, setSysLatency] = useState(18);

  useEffect(() => {
    const interval = setInterval(() => {
      setSysCpu(prev => Math.max(12, Math.min(88, prev + Math.floor(Math.random() * 11) - 5)));
      setSysRam(prev => Math.max(30, Math.min(65, prev + Math.floor(Math.random() * 5) - 2)));
      setSysTraffic(prev => Math.max(0.4, Math.min(4.8, Number((prev + (Math.random() * 0.6) - 0.3).toFixed(2)))));
      setSysLatency(prev => Math.max(12, Math.min(45, prev + Math.floor(Math.random() * 5) - 2)));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // System stats computation
  const totalBalance = users.reduce((acc, u) => acc + (u.balance || 0), 0);
  const totalMined = users.reduce((acc, u) => acc + (u.minedBalance || 0), 0);
  const totalVIPUsers = users.filter(u => u.hashrate > 0).length;
  const suspendedUsers = users.filter(u => u.role === "blocked").length;

  // Search & Filter state
  const [userSearch, setUserSearch] = useState("");
  const [selectedUserLogs, setSelectedUserLogs] = useState<any[]>([]);

  // New User Form State
  const [newUserForm, setNewUserForm] = useState({
    name: "", email: "", phone: "", password: "", balance: "0", hashrate: "0", role: "user"
  });

  // Edit User Form State
  const [editUserForm, setEditUserForm] = useState<any>(null);

  // General site settings
  const [siteSettings, setSiteSettings] = useState({
    siteName: "AURA MINING",
    logoText: "AURA",
    maintenance: false,
    commissionRate: "5.00",
    maxReferralDepth: "3",
    smtpHost: "smtp.auramining.io",
    smtpPort: "465",
    seoKeywords: "aura, cloud mining, asic, btc pool"
  });

  // Administrative wallets state
  const [wallets, setWallets] = useState<Record<string, string>>({
    BTC: "bc1qxy2kg3ut7wvf7z3000vl3ga3090vl05g2m",
    ETH: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    BNB: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    SOL: "HN7cAB8B4VFE5u7E48n6g28hYtC5Rk3aLgB4z8M",
    LTC: "LQL9gB5v6vT5eM4pLgB7t3F6gHjT6yV7b8",
    TRX: "TY9Hn6hYtC5Rk3aLgB4z8MVFE5u7E48",
    USDT_ERC20: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    USDT_TRC20: "TY9Hn6hYtC5Rk3aLgB4z8MVFE5u7E48"
  });

  // Wallet Audit Logs
  const [walletAudits, setWalletAudits] = useState<any[]>([
    { admin: "SuperAdmin", date: "2026-07-15 10:14", currency: "USDT TRC20", oldAddress: "TY8Xn6...", newAddress: "TY9Hn6hYtC5Rk3aLgB4z8MVFE5u7E48", ip: "198.162.1.44", browser: "Chrome" }
  ]);

  // Crypto Payment Gate States
  const [payments, setPayments] = useState<any[]>([
    { id: "PAY-901", user: "derickfeliz844@gmail.com", plan: "Gold Node Plan", amount: "1,500.00 USD", coin: "USDT TRC20", address: "TY9Hn6hYtC5Rk3aLgB4z8MVFE5u7E48", txid: "0x89fd10bc44c9d92131ef8a7bde231cd89fa121bc1e34ee49bcde", status: "Pending", date: "2026-07-18 21:04" },
    { id: "PAY-902", user: "alpha_miner@gmail.com", plan: "Diamond ASIC", amount: "5,000.00 USD", coin: "BTC", address: "bc1qxy2kg3ut7wvf7z3000vl3ga3090vl05g2m", txid: "0x76de91ab42c8d8101cef8b6abde191cd81fa98ac1e23fe41bcce", status: "Approved", date: "2026-07-17 14:22" },
    { id: "PAY-903", user: "toxic_user@bad.com", plan: "Bronze Starter", amount: "150.00 USD", coin: "SOL", address: "HN7cAB8B4VFE5u7E48n6g28hYtC5Rk3aLgB4z8M", txid: "0x12fa90ab12c3d4101eef8b6abde121cd81fa98bc1e23fe41bcde", status: "Fraud", date: "2026-07-16 09:12" }
  ]);

  // Withdrawal Gate States
  const [withdrawals, setWithdrawals] = useState<any[]>([
    { id: "WD-101", user: "derickfeliz844@gmail.com", amount: "250.00 USD", wallet: "bc1q89dfk0fks...", coin: "BTC", network: "Bitcoin Native", fee: "5.00 USD", status: "Pending", date: "2026-07-18 20:30" },
    { id: "WD-102", user: "m_rich@yahoo.com", amount: "1,200.00 USD", wallet: "TY23ks...", coin: "USDT TRC20", network: "Tron (TRC20)", fee: "1.00 USD", status: "Paid", date: "2026-07-18 11:15" },
    { id: "WD-103", user: "spammer@gmail.com", amount: "50.00 USD", wallet: "0x12ab...", coin: "ETH", network: "Ethereum ERC20", fee: "12.00 USD", status: "Rejected", date: "2026-07-15 04:10" }
  ]);

  // VIP & Mining Plans State
  const [plans, setPlans] = useState<any[]>([
    { id: "bronze", name: "Bronze Starter Node", price: 150, description: "AURA ASIC Mining Pool Basic Access", duration: "12 Months", roi: "120%", daily: 0.85, monthly: 25.5, status: "Active", usersCount: 341, rewards: "Basic VIP Perks", referredBonus: "5%" },
    { id: "silver", name: "Silver Advanced Node", price: 500, description: "AURA Dedicated Cloud ASIC Hashrate", duration: "12 Months", roi: "135%", daily: 3.20, monthly: 96.0, status: "Active", usersCount: 182, rewards: "Standard VIP Perks", referredBonus: "7%" },
    { id: "gold", name: "Gold Enterprise Node", price: 1500, description: "High Efficiency ASIC Mining Pool Node", duration: "12 Months", roi: "155%", daily: 11.20, monthly: 336.0, status: "Active", usersCount: 92, rewards: "Premium Support & VIP Status", referredBonus: "10%" },
    { id: "diamond", name: "Diamond Supreme Cluster", price: 5000, description: "Full ASIC Cluster Allocation Server Room", duration: "12 Months", roi: "180%", daily: 45.00, monthly: 1350.0, status: "Active", usersCount: 15, rewards: "Dedicated Account Manager & Hardware Access", referredBonus: "15%" }
  ]);
  const [editingPlan, setEditingPlan] = useState<any | null>(null);
  const [showCreatePlan, setShowCreatePlan] = useState(false);
  const [newPlanForm, setNewPlanForm] = useState({
    id: "", name: "", price: "0", description: "", duration: "12 Months", roi: "120%", daily: "0", monthly: "0", status: "Active", rewards: "", referredBonus: "5%"
  });

  // Financial statistics
  const dailyProfitSim = 1420.50;
  const monthlyProfitSim = 42930.00;
  const annualProfitSim = 512900.00;

  // Custom Notifications Center
  const [notifTarget, setNotifTarget] = useState("all");
  const [notifTargetUser, setNotifTargetUser] = useState("");
  const [notifChannel, setNotifChannel] = useState("all");
  const [notifTitle, setNotifTitle] = useState("");
  const [notifMessage, setNotifMessage] = useState("");
  const [notifScheduled, setNotifScheduled] = useState("");
  const [notifStatus, setNotifStatus] = useState("");

  // Role Access Matrix
  const [rolesList, setRolesList] = useState<any[]>([
    { role: "Super Administrador", userCount: 1, color: "text-red-500 bg-red-500/10 border-red-500/20", perms: { view: true, edit_users: true, payments: true, wallets: true, config: true, logs: true } },
    { role: "Administrador", userCount: 2, color: "text-orange-500 bg-orange-500/10 border-orange-500/20", perms: { view: true, edit_users: true, payments: true, wallets: false, config: true, logs: true } },
    { role: "Moderador", userCount: 3, color: "text-yellow-500 bg-yellow-500/10 border-yellow-500/20", perms: { view: true, edit_users: false, payments: false, wallets: false, config: false, logs: true } },
    { role: "Soporte", userCount: 4, color: "text-blue-500 bg-blue-500/10 border-blue-500/20", perms: { view: true, edit_users: false, payments: false, wallets: false, config: false, logs: false } },
    { role: "Auditor", userCount: 1, color: "text-green-500 bg-green-500/10 border-green-500/20", perms: { view: true, edit_users: false, payments: false, wallets: false, config: false, logs: true } },
    { role: "Finanzas", userCount: 1, color: "text-purple-500 bg-purple-500/10 border-purple-500/20", perms: { view: true, edit_users: false, payments: true, wallets: false, config: false, logs: false } }
  ]);

  // Security IP whitelist and logs
  const [ipWhitelists, setIpWhitelists] = useState<string[]>(["192.168.1.1", "127.0.0.1", "84.21.92.14"]);
  const [newIpWhitelist, setNewIpWhitelist] = useState("");
  const [securityAlarms, setSecurityAlarms] = useState<any[]>([
    { id: 1, date: "2026-07-18 22:14", type: "Suspect IP", details: "Multiple login attempts on derickfeliz844@gmail.com from suspicious country proxy.", ip: "185.220.101.5", status: "Flagged" },
    { id: 2, date: "2026-07-17 18:45", type: "Wallet Modified", details: "Admin SuperAdmin changed BTC payout address details.", ip: "127.0.0.1", status: "Verified" }
  ]);

  // User Actions handlers
  const handleToggleUserBlock = async (user: any) => {
    try {
      const isBlocked = user.role === 'blocked';
      const newRole = isBlocked ? 'user' : 'blocked';
      const res = await adminFetch(`/api/admin/users/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...user, role: newRole })
      });
      if (res.ok) {
        await fetchAdminData();
        // Record log
        const details = isBlocked ? `Socio desbloqueado: ${user.email}` : `Socio bloqueado/suspendido: ${user.email}`;
        await adminFetch("/api/admin/logs/inject", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "USER_SECURITY", details, type: isBlocked ? "success" : "warning" })
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUserForm) return;
    try {
      const res = await adminFetch(`/api/admin/users/${editUserForm.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editUserForm)
      });
      if (res.ok) {
        await fetchAdminData();
        setEditingUser(null);
        setEditUserForm(null);
        // Inject audit event
        await adminFetch("/api/admin/logs/inject", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "USER_EDIT", details: `Perfil actualizado para ${editUserForm.email}`, type: "success" })
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdjustBalance = async (user: any, action: 'add' | 'sub', amountStr: string) => {
    const amount = parseFloat(amountStr);
    if (isNaN(amount) || amount <= 0) return;
    try {
      const finalAmount = action === 'add' ? amount : -amount;
      const res = await adminFetch(`/api/admin/users/${user.id}/balance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: finalAmount })
      });
      if (res.ok) {
        await fetchAdminData();
        // Log action
        const details = `${action === 'add' ? 'Suma' : 'Resta'} manual de saldo: $${amount} USD a ${user.email}`;
        await adminFetch("/api/admin/logs/inject", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "FINANCIAL", details, type: "success" })
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUserSubmit = async (userId: string) => {
    if (!confirm("¿Está completamente seguro de eliminar este usuario de forma permanente? Esta acción no se puede deshacer.")) return;
    try {
      const res = await adminFetch(`/api/admin/users/${userId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        await fetchAdminData();
        setEditingUser(null);
        // Log action
        await adminFetch("/api/admin/logs/inject", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "USER_DELETE", details: `Socio ID ${userId} eliminado permanentemente.`, type: "error" })
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Payout / Wallets Admin methods
  const handleSaveWalletAddress = (currency: string, newAddr: string) => {
    if (!newAddr) return;
    const old = wallets[currency];
    setWallets(prev => ({ ...prev, [currency]: newAddr }));
    setWalletAudits(prev => [
      { admin: "SuperAdmin", date: new Date().toISOString().replace('T', ' ').substring(0, 16), currency, oldAddress: old, newAddress: newAddr, ip: "127.0.0.1", browser: "Browser Client" },
      ...prev
    ]);
  };

  // CSV/Excel data export simulators
  const triggerDataExport = (format: 'CSV' | 'Excel' | 'PDF', title: string) => {
    const dataString = `Exported ${title} on ${new Date().toLocaleString()}\n`;
    const blob = new Blob([dataString], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${title.replace(/\s+/g, '_').toLowerCase()}.${format.toLowerCase()}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Payment logic
  const handlePaymentStatus = (id: string, newStatus: string) => {
    setPayments(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));
  };

  // Withdrawal approval
  const handleWithdrawalStatus = (id: string, newStatus: string) => {
    setWithdrawals(prev => prev.map(w => w.id === id ? { ...w, status: newStatus } : w));
  };

  // Notification sender
  const handleSendNotification = (e: React.FormEvent) => {
    e.preventDefault();
    setNotifStatus("loading");
    setTimeout(() => {
      setNotifStatus("success");
      setNotifTitle("");
      setNotifMessage("");
    }, 1500);
  };

  // Plan actions
  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPlan) {
      setPlans(prev => prev.map(p => p.id === editingPlan.id ? editingPlan : p));
      setEditingPlan(null);
    } else {
      setPlans(prev => [...prev, { ...newPlanForm, usersCount: 0 }]);
      setShowCreatePlan(false);
      setNewPlanForm({
        id: "", name: "", price: "0", description: "", duration: "12 Months", roi: "120%", daily: "0", monthly: "0", status: "Active", rewards: "", referredBonus: "5%"
      });
    }
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row bg-black min-h-screen text-gray-100 font-sans">
      
      {/* 1. SIDEBAR NAVIGATION */}
      <aside className="w-full lg:w-64 bg-[#0a0a0a] border-b lg:border-b-0 lg:border-r border-[#1f1f1f] p-5 flex flex-col justify-between shrink-0">
        <div className="space-y-6">
          <div>
            <div className="font-bebas text-3xl tracking-wider text-[#D90429] mb-1">
              AURA <span className="text-white">MINING</span>
            </div>
            <p className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">
              ADMIN CONTROL CONSOLE
            </p>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                activeTab === "dashboard" ? "bg-[#D90429]/15 text-[#D90429] border-l-4 border-[#D90429]" : "text-gray-400 hover:bg-gray-900 hover:text-white"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <BarChart2 className="w-4 h-4" />
                <span>Métricas Panel</span>
              </div>
              <span className="bg-[#161616] text-[#D90429] px-1.5 py-0.5 rounded text-[9px] font-mono font-bold animate-pulse">Live</span>
            </button>

            <button
              onClick={() => setActiveTab("users")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                activeTab === "users" ? "bg-[#D90429]/15 text-[#D90429] border-l-4 border-[#D90429]" : "text-gray-400 hover:bg-gray-900 hover:text-white"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Users className="w-4 h-4" />
                <span>Control Socios</span>
              </div>
              <span className="bg-[#161616] text-gray-400 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold">{users.length}</span>
            </button>

            <button
              onClick={() => setActiveTab("plans")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                activeTab === "plans" ? "bg-[#D90429]/15 text-[#D90429] border-l-4 border-[#D90429]" : "text-gray-400 hover:bg-gray-900 hover:text-white"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <QrCode className="w-4 h-4 text-yellow-500" />
                <span>Gestión de Planes</span>
              </div>
              <span className="bg-yellow-500/10 text-yellow-500 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold">{plans.length}</span>
            </button>

            <button
              onClick={() => setActiveTab("payments")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                activeTab === "payments" ? "bg-[#D90429]/15 text-[#D90429] border-l-4 border-[#D90429]" : "text-gray-400 hover:bg-gray-900 hover:text-white"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Coins className="w-4 h-4 text-green-500" />
                <span>Pagos Criptográficos</span>
              </div>
              <span className="bg-green-500/10 text-green-500 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold">
                {payments.filter(p => p.status === "Pending").length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab("wallets")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                activeTab === "wallets" ? "bg-[#D90429]/15 text-[#D90429] border-l-4 border-[#D90429]" : "text-gray-400 hover:bg-gray-900 hover:text-white"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <KeyRound className="w-4 h-4 text-red-500" />
                <span>Administrar Wallets</span>
              </div>
              <span className="bg-[#161616] text-gray-500 text-[8px] font-mono uppercase">Vault</span>
            </button>

            <button
              onClick={() => setActiveTab("withdrawals")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                activeTab === "withdrawals" ? "bg-[#D90429]/15 text-[#D90429] border-l-4 border-[#D90429]" : "text-gray-400 hover:bg-gray-900 hover:text-white"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <ArrowUpRight className="w-4 h-4 text-orange-500" />
                <span>Gestión de Retiros</span>
              </div>
              {withdrawals.filter(w => w.status === "Pending").length > 0 && (
                <span className="bg-orange-500/20 text-orange-400 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold">
                  {withdrawals.filter(w => w.status === "Pending").length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("referrals")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                activeTab === "referrals" ? "bg-[#D90429]/15 text-[#D90429] border-l-4 border-[#D90429]" : "text-gray-400 hover:bg-gray-900 hover:text-white"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Globe className="w-4 h-4 text-purple-400" />
                <span>Red & Referidos</span>
              </div>
              <span className="bg-purple-500/10 text-purple-400 px-1 py-0.5 rounded text-[8px] font-mono font-bold uppercase">Multilevel</span>
            </button>

            <button
              onClick={() => setActiveTab("financial")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                activeTab === "financial" ? "bg-[#D90429]/15 text-[#D90429] border-l-4 border-[#D90429]" : "text-gray-400 hover:bg-gray-900 hover:text-white"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                <span>Gestión Financiera</span>
              </div>
              <span className="text-[8px] font-mono text-gray-500 uppercase">Ledger</span>
            </button>

            <button
              onClick={() => setActiveTab("reports")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                activeTab === "reports" ? "bg-[#D90429]/15 text-[#D90429] border-l-4 border-[#D90429]" : "text-gray-400 hover:bg-gray-900 hover:text-white"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <FileText className="w-4 h-4 text-gray-300" />
                <span>Reportes Auto</span>
              </div>
              <span className="bg-[#161616] text-gray-500 text-[8px] font-mono">PDF</span>
            </button>

            <button
              onClick={() => setActiveTab("notifications")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                activeTab === "notifications" ? "bg-[#D90429]/15 text-[#D90429] border-l-4 border-[#D90429]" : "text-gray-400 hover:bg-gray-900 hover:text-white"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Megaphone className="w-4 h-4 text-pink-400" />
                <span>Centro Notificaciones</span>
              </div>
              <span className="bg-pink-500/10 text-pink-400 px-1 py-0.5 rounded text-[8px] font-mono">Push</span>
            </button>

            <button
              onClick={() => setActiveTab("roles")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                activeTab === "roles" ? "bg-[#D90429]/15 text-[#D90429] border-l-4 border-[#D90429]" : "text-gray-400 hover:bg-gray-900 hover:text-white"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span>Gestión de Roles</span>
              </div>
              <span className="bg-emerald-500/10 text-emerald-400 px-1 py-0.5 rounded text-[8px] font-mono">RBAC</span>
            </button>

            <button
              onClick={() => setActiveTab("security")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                activeTab === "security" ? "bg-[#D90429]/15 text-[#D90429] border-l-4 border-[#D90429]" : "text-gray-400 hover:bg-gray-900 hover:text-white"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <ShieldAlert className="w-4 h-4 text-amber-500" />
                <span>Logs de Seguridad</span>
              </div>
              <span className="bg-red-500/10 text-red-500 text-[8px] px-1 rounded animate-pulse">Audit</span>
            </button>

            <button
              onClick={() => setActiveTab("system-settings")}
              className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                activeTab === "system-settings" ? "bg-[#D90429]/15 text-[#D90429] border-l-4 border-[#D90429]" : "text-gray-400 hover:bg-gray-900 hover:text-white"
              }`}
            >
              <Settings className="w-4 h-4 text-gray-400" />
              <span>Configuración General</span>
            </button>
          </nav>
        </div>

        {/* Server resources monitor panel */}
        <div className="pt-4 border-t border-[#1f1f1f] space-y-3">
          <div className="bg-black border border-[#1f1f1f] p-3 rounded-lg text-[10px] space-y-1.5">
            <div className="flex justify-between items-center text-gray-500">
              <span className="flex items-center gap-1">
                <Cpu className="w-3 h-3 text-[#D90429]" /> CPU Server
              </span>
              <span className="font-mono text-white">{sysCpu}%</span>
            </div>
            <div className="w-full bg-[#111] h-1 rounded-full overflow-hidden">
              <div className="bg-[#D90429] h-full transition-all duration-1000" style={{ width: `${sysCpu}%` }} />
            </div>

            <div className="flex justify-between items-center text-gray-500">
              <span className="flex items-center gap-1">
                <HardDrive className="w-3 h-3 text-cyan-400" /> RAM Server
              </span>
              <span className="font-mono text-white">{sysRam}%</span>
            </div>
            <div className="w-full bg-[#111] h-1 rounded-full overflow-hidden">
              <div className="bg-cyan-400 h-full transition-all duration-1000" style={{ width: `${sysRam}%` }} />
            </div>

            <div className="flex justify-between items-center text-gray-400 text-[9px] pt-1">
              <span>SISTEMA:</span>
              <span className="text-green-400 font-bold uppercase animate-pulse">OPTIMAL</span>
            </div>
          </div>

          <button 
            onClick={handleAdminLogout}
            className="w-full flex items-center justify-center space-x-2 bg-red-950/20 border border-red-900/40 hover:bg-[#D90429] hover:text-white py-2 rounded-lg text-xs font-semibold text-red-300 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Salir Consola</span>
          </button>
        </div>
      </aside>

      {/* 2. MAIN WORKSPACE AREA */}
      <main className="flex-1 p-6 md:p-8 bg-gradient-to-br from-[#040404] to-[#0a0000] overflow-y-auto max-w-full">
        
        {/* ----------------- ADMIN BREADCRUMBS & BACK BUTTON ----------------- */}
        <div className="bg-black/40 backdrop-blur-md border border-[#1f1f1f] rounded-xl px-4 py-3 mb-6 flex flex-wrap items-center justify-between gap-4 text-xs">
          {/* Back Button */}
          <button
            onClick={handleAdminBack}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#D90429]/10 hover:bg-[#D90429] border border-[#D90429]/30 text-gray-200 hover:text-white font-semibold transition-all cursor-pointer group active:scale-95"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform text-[#D90429] group-hover:text-white" />
            <span>Atrás</span>
          </button>

          {/* Breadcrumbs */}
          <div className="flex items-center space-x-1.5 text-gray-400 overflow-x-auto py-1 max-w-full scrollbar-none">
            {(() => {
              const crumbs = [
                { label: "Consola Admin", tab: "dashboard", action: () => { isNavigatingAdmin.current = true; setActiveTab("dashboard"); setEditingUser(null); setShowCreateUser(false); } }
              ];
              
              if (activeTab !== 'dashboard') {
                crumbs.push({
                  label: getAdminTabLabel(activeTab),
                  tab: activeTab,
                  action: () => { isNavigatingAdmin.current = true; setActiveTab(activeTab); setEditingUser(null); setShowCreateUser(false); }
                });
              }

              if (activeTab === 'users') {
                if (editingUser) {
                  crumbs.push({
                    label: `Editar Socio (${editingUser.name})`,
                    tab: 'users',
                    action: () => {}
                  });
                } else if (showCreateUser) {
                  crumbs.push({
                    label: "Nuevo Socio",
                    tab: 'users',
                    action: () => {}
                  });
                }
              }

              return crumbs.map((crumb, idx) => {
                const isLast = idx === crumbs.length - 1;
                return (
                  <div key={idx} className="flex items-center space-x-1.5 shrink-0">
                    {idx > 0 && <span className="text-gray-600 font-mono">/</span>}
                    {isLast ? (
                      <span className="text-[#D90429] font-bold tracking-wide bg-[#D90429]/10 border border-[#D90429]/30 px-2 py-0.5 rounded">
                        {crumb.label}
                      </span>
                    ) : (
                      <button
                        onClick={crumb.action}
                        className="hover:text-white transition-colors cursor-pointer hover:underline text-gray-400 font-medium"
                      >
                        {crumb.label}
                      </button>
                    )}
                  </div>
                );
              });
            })()}
          </div>
        </div>
        
        {/* Header content and search */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 pb-4 border-b border-[#1f1f1f] gap-4">
          <div>
            <h1 className="font-bebas text-3xl md:text-4xl tracking-wider text-white uppercase flex items-center gap-2">
              <span>Panel de Administración Empresarial</span>
              <span className="text-xs bg-[#D90429]/10 text-[#D90429] border border-[#D90429]/20 px-2 py-0.5 rounded uppercase font-sans tracking-wide">
                Level SuperAdmin
              </span>
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Consola unificada de control de nodos de minería ASIC, seguridad, finanzas e histórico de transacciones.
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="text-xs text-right hidden sm:block">
              <p className="text-gray-500">Última Sincronización:</p>
              <p className="font-mono text-white text-[11px]">{new Date().toLocaleTimeString()}</p>
            </div>
            <button 
              onClick={() => fetchAdminData()} 
              className="p-2 bg-[#111] hover:bg-[#222] border border-[#2a2a2a] text-gray-400 hover:text-white rounded-lg transition-colors cursor-pointer"
              title="Sincronizar datos"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ----------------------------------------------------------------------
            TAB 1: METRICS DASHBOARD
            ---------------------------------------------------------------------- */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            {/* Top real-time metrics row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#070707] border border-[#1f1f1f] p-4 rounded-xl relative overflow-hidden group hover:border-[#D90429]/40 transition-colors">
                <span className="text-[10px] uppercase font-bold tracking-widest text-gray-500">Socios Registrados</span>
                <div className="text-2xl font-extrabold text-white mt-1">{users.length} <span className="text-xs text-gray-600">cuentas</span></div>
                <div className="text-[9px] text-green-500 flex items-center gap-1 mt-1 font-mono">
                  <TrendingUp className="w-3 h-3" /> +14% esta semana
                </div>
              </div>

              <div className="bg-[#070707] border border-[#1f1f1f] p-4 rounded-xl relative overflow-hidden group hover:border-[#D90429]/40 transition-colors">
                <span className="text-[10px] uppercase font-bold tracking-widest text-gray-500">Usuarios Activos Hoy</span>
                <div className="text-2xl font-extrabold text-[#D90429] mt-1">{Math.floor(users.length * 0.85)} <span className="text-xs text-gray-600">online</span></div>
                <div className="text-[9px] text-gray-500 flex items-center gap-1 mt-1 font-mono">
                  Sincronizado vía ASIC node pool
                </div>
              </div>

              <div className="bg-[#070707] border border-[#1f1f1f] p-4 rounded-xl relative overflow-hidden group hover:border-[#D90429]/40 transition-colors">
                <span className="text-[10px] uppercase font-bold tracking-widest text-gray-500">Balance Custodiado (USD)</span>
                <div className="text-2xl font-extrabold text-green-400 mt-1">${totalBalance.toLocaleString("en-US", { maximumFractionDigits: 2 })}</div>
                <div className="text-[9px] text-green-500 flex items-center gap-1 mt-1 font-mono">
                  Vault Secure-Wallet Active
                </div>
              </div>

              <div className="bg-[#070707] border border-[#1f1f1f] p-4 rounded-xl relative overflow-hidden group hover:border-[#D90429]/40 transition-colors">
                <span className="text-[10px] uppercase font-bold tracking-widest text-gray-500">Total ASIC Mined</span>
                <div className="text-2xl font-extrabold text-white mt-1">${totalMined.toLocaleString("en-US", { maximumFractionDigits: 2 })}</div>
                <div className="text-[9px] text-gray-500 flex items-center gap-1 mt-1 font-mono">
                  {totalVIPUsers} socios minando activamente
                </div>
              </div>
            </div>

            {/* Middle telemetry & charts row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Telemetry charts simulation */}
              <div className="lg:col-span-2 bg-[#0a0a0a] border border-[#1a1a1a] p-5 rounded-xl space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-[#1f1f1f]">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Monitoreo de Infraestructura</h3>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> Servidor</span>
                    <span>Latencia: {sysLatency}ms</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="bg-black/40 border border-[#1f1f1f] p-3 rounded-lg">
                    <p className="text-[10px] text-gray-500 font-mono">CONSUMO DISCO</p>
                    <p className="text-xl font-bold font-mono text-cyan-400 mt-1">72.4%</p>
                    <p className="text-[9px] text-gray-600 mt-1">92.4GB / 128GB</p>
                  </div>
                  <div className="bg-black/40 border border-[#1f1f1f] p-3 rounded-lg">
                    <p className="text-[10px] text-gray-500 font-mono">TRÁFICO RED</p>
                    <p className="text-xl font-bold font-mono text-[#D90429] mt-1">{sysTraffic} MB/s</p>
                    <p className="text-[9px] text-gray-600 mt-1">Ingress/Egress</p>
                  </div>
                  <div className="bg-black/40 border border-[#1f1f1f] p-3 rounded-lg">
                    <p className="text-[10px] text-gray-500 font-mono">ERRORES SISTEMA</p>
                    <p className="text-xl font-bold font-mono text-emerald-400 mt-1">0</p>
                    <p className="text-[9px] text-green-500 mt-1">No alerts active</p>
                  </div>
                </div>

                <div className="bg-[#050505] p-3 rounded-lg border border-[#161616] font-mono text-[11px] text-gray-400 space-y-2">
                  <p className="text-[10px] text-gray-600 uppercase font-bold tracking-wider mb-1">Últimos Eventos de Auditoría (WebSocket):</p>
                  <div className="space-y-1 max-h-36 overflow-y-auto">
                    <p><span className="text-gray-600">[22:45:06]</span> <span className="text-[#D90429]">SYS</span>: Actualización exitosa de traducción ("limit_500_vip" a "3M VIP").</p>
                    <p><span className="text-gray-600">[22:30:14]</span> <span className="text-green-400">FIN</span>: Retiro pendiente de derickfeliz844@gmail.com registrado en cola.</p>
                    <p><span className="text-gray-600">[21:04:12]</span> <span className="text-yellow-500">SEC</span>: Conexión SSL exitosa de administrador desde IP autorizada.</p>
                  </div>
                </div>
              </div>

              {/* Financial snapshot ledger */}
              <div className="bg-[#0a0a0a] border border-[#1a1a1a] p-5 rounded-xl flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-3">Flujo Financiero Semanal</h3>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-[#161616]">
                      <span className="text-xs text-gray-400">Ventas del Día</span>
                      <span className="text-sm font-mono text-white font-bold">${dailyProfitSim.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-[#161616]">
                      <span className="text-xs text-gray-400">Ventas del Mes</span>
                      <span className="text-sm font-mono text-white font-bold">${monthlyProfitSim.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-[#161616]">
                      <span className="text-xs text-gray-400">Ventas Totales</span>
                      <span className="text-sm font-mono text-green-400 font-bold">${annualProfitSim.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-[#161616]">
                      <span className="text-xs text-gray-400">Usuarios Suspendidos / Bloqueados</span>
                      <span className="text-sm font-mono text-red-500 font-bold">{suspendedUsers}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <button 
                    onClick={() => triggerDataExport("CSV", "Weekly Finance Ledger")}
                    className="w-full bg-[#111] hover:bg-[#222] border border-[#2a2a2a] text-xs py-2 rounded font-mono text-gray-300 hover:text-white transition-colors cursor-pointer"
                  >
                    Exportar Libro Diario (.csv)
                  </button>
                </div>
              </div>
            </div>

            {/* Income by cryptocurrency list */}
            <div className="bg-[#0a0a0a] border border-[#191919] p-5 rounded-xl">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-4">Ingresos Consolidados por Criptomoneda</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
                {[
                  { symbol: "BTC", value: "1.42", color: "text-yellow-500", label: "Bitcoin" },
                  { symbol: "ETH", value: "12.85", color: "text-purple-400", label: "Ethereum" },
                  { symbol: "BNB", value: "34.10", color: "text-yellow-400", label: "BNB" },
                  { symbol: "SOL", value: "98.20", color: "text-cyan-400", label: "Solana" },
                  { symbol: "LTC", value: "45.00", color: "text-blue-400", label: "Litecoin" },
                  { symbol: "TRX", value: "124,500", color: "text-red-500", label: "Tron" },
                  { symbol: "USDT_ERC20", value: "24,800", color: "text-emerald-400", label: "USDT ERC20" },
                  { symbol: "USDT_TRC20", value: "48,910", color: "text-emerald-500", label: "USDT TRC20" }
                ].map((c, i) => (
                  <div key={i} className="bg-black/60 p-3 rounded-lg border border-[#1f1f1f] text-center">
                    <span className={`text-xs font-bold ${c.color}`}>{c.symbol}</span>
                    <p className="text-[10px] text-gray-500 mt-0.5">{c.label}</p>
                    <p className="text-sm font-mono text-white font-bold mt-1">{c.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------------
            TAB 2: CONTROL DE SOCIOS (USER MANAGEMENT)
            ---------------------------------------------------------------------- */}
        {activeTab === "users" && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0a0a0a] p-4 rounded-xl border border-[#1f1f1f]">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Buscar socio por email, ID, o billetera..."
                  value={userSearch}
                  onChange={e => setUserSearch(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] focus:border-[#D90429] rounded-lg pl-9 pr-4 py-2 text-xs text-white outline-none transition-colors"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setNewUserForm({ name: "", email: "", phone: "", password: "", balance: "0", hashrate: "0", role: "user" });
                    setShowCreateUser(true);
                  }}
                  className="bg-[#D90429] hover:bg-red-600 text-white px-4 py-2 rounded-lg text-xs font-bold uppercase transition-transform active:scale-95 cursor-pointer flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nuevo Socio</span>
                </button>
                <button 
                  onClick={() => triggerDataExport("CSV", "Partners Database")}
                  className="bg-zinc-800 hover:bg-zinc-700 text-gray-200 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Exportar BD
                </button>
              </div>
            </div>

            {/* Partners list table */}
            <div className="bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#111] text-gray-500 uppercase font-bold text-[10px] tracking-wider border-b border-[#222]">
                      <th className="py-3 px-4">Identificación</th>
                      <th className="py-3 px-4">Contacto / Código</th>
                      <th className="py-3 px-4">Balances & Hashrate</th>
                      <th className="py-3 px-4">Estado Seguridad</th>
                      <th className="py-3 px-4">Auditoría Acceso</th>
                      <th className="py-3 px-4 text-right">Acciones Administrativas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#181818]">
                    {users.filter(u => {
                      const q = userSearch.toLowerCase();
                      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.codeUsed && u.codeUsed.toLowerCase().includes(q));
                    }).map((u) => (
                      <tr key={u.id} className="hover:bg-[#111]/40 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold text-white text-sm">{u.name}</div>
                          <div className="text-[10px] text-gray-500 font-mono">ID: {u.id}</div>
                        </td>
                        <td className="py-3 px-4 space-y-0.5">
                          <div className="text-gray-300 font-mono font-bold">{u.email}</div>
                          <div className="text-gray-500 text-[10px] font-mono">{u.phone || "Sin Teléfono"}</div>
                          <div className="text-[10px] text-gray-500">
                            Código: <span className="text-[#D90429] font-bold">{u.codeUsed || "Directo"}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded text-[11px] font-bold font-mono">
                              ${(u.balance || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })} USD
                            </span>
                          </div>
                          <div className="text-[10px] text-gray-500">
                            Minería: <span className="text-[#D90429] font-mono font-bold">{u.hashrate || 0} TH/s</span> | ${(u.minedBalance || 0).toFixed(2)} Mined
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          {u.role === 'blocked' ? (
                            <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-red-950/40 text-red-400 border border-red-900/40 font-bold text-[9px] uppercase tracking-wider">
                              <ShieldAlert className="w-3 h-3 text-red-500" />
                              <span>BLOQUEADO</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-green-950/40 text-green-400 border border-green-900/40 font-bold text-[9px] uppercase tracking-wider">
                              <ShieldCheck className="w-3 h-3 text-green-500" />
                              <span>ACTIVO</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 space-y-0.5 font-mono text-[10px] text-gray-500">
                          <div className="text-gray-300">{u.ip || "Unknown IP"}</div>
                          <div>{u.device || "Mobile"} • {u.browser || "Chrome"}</div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            {/* Impersonation action */}
                            <button
                              onClick={() => onImpersonate(u)}
                              className="bg-yellow-500/10 hover:bg-yellow-500 text-yellow-500 hover:text-black border border-yellow-500/20 text-[10px] font-bold px-2.5 py-1 rounded transition-all cursor-pointer"
                              title="Acceder como este usuario"
                            >
                              Impersonar
                            </button>
                            
                            <button
                              onClick={() => {
                                setEditUserForm({ ...u });
                                setEditingUser(u);
                              }}
                              className="bg-blue-500/10 hover:bg-blue-500 border border-blue-500/20 text-blue-400 hover:text-white text-[10px] font-bold px-2 py-1 rounded transition-all cursor-pointer"
                            >
                              Editar
                            </button>

                            <button
                              onClick={() => handleToggleUserBlock(u)}
                              className={`text-[10px] font-bold px-2 py-1 rounded border transition-all cursor-pointer ${
                                u.role === 'blocked'
                                  ? "bg-green-500/10 hover:bg-green-500 border-green-500/20 text-green-400 hover:text-white"
                                  : "bg-orange-500/10 hover:bg-orange-500 border-orange-500/20 text-orange-400 hover:text-white"
                              }`}
                            >
                              {u.role === 'blocked' ? "Activar" : "Suspender"}
                            </button>

                            <button
                              onClick={() => handleDeleteUserSubmit(u.id)}
                              className="bg-red-500/10 hover:bg-red-500 border border-red-500/20 text-red-400 hover:text-white text-[10px] font-bold px-2 py-1 rounded transition-all cursor-pointer"
                            >
                              Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------------
            TAB 3: GESTIÓN DE PLANES (CRUD MODULAR DE PLANES DE MINERÍA)
            ---------------------------------------------------------------------- */}
        {activeTab === "plans" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-[#0a0a0a] p-4 rounded-xl border border-[#1f1f1f]">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Planes VIP de Minería ASIC</h3>
                <p className="text-xs text-gray-500 mt-1">Configure los parámetros de ROI, beneficio diario, precio y límites por usuario de los nodos de minería.</p>
              </div>
              <button
                onClick={() => setShowCreatePlan(true)}
                className="bg-[#D90429] hover:bg-red-600 text-white px-4 py-2 rounded-lg text-xs font-bold uppercase cursor-pointer"
              >
                Crear Nuevo Plan
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {plans.map((p) => (
                <div key={p.id} className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl space-y-4 relative group hover:border-[#D90429]/40 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-mono text-gray-500 font-bold uppercase">ID: {p.id}</span>
                      <h4 className="text-base font-bold text-white mt-1">{p.name}</h4>
                    </div>
                    <span className="bg-[#D90429]/10 text-[#D90429] border border-[#D90429]/20 px-2.5 py-1 rounded text-xs font-bold font-mono">
                      ${p.price} USD
                    </span>
                  </div>

                  <p className="text-xs text-gray-400 leading-relaxed">{p.description}</p>

                  <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-mono">
                    <div className="bg-black/60 p-2 rounded">
                      <span className="text-gray-500 block">DURACIÓN</span>
                      <span className="text-white font-bold">{p.duration}</span>
                    </div>
                    <div className="bg-black/60 p-2 rounded">
                      <span className="text-gray-500 block">RETORNO ROI</span>
                      <span className="text-green-400 font-bold">{p.roi}</span>
                    </div>
                    <div className="bg-black/60 p-2 rounded">
                      <span className="text-gray-500 block">COMISIÓN REF</span>
                      <span className="text-yellow-500 font-bold">{p.referredBonus}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                    <div className="bg-black/40 p-2 rounded flex justify-between">
                      <span className="text-gray-500">Diario:</span>
                      <span className="text-white font-bold">${p.daily} USD</span>
                    </div>
                    <div className="bg-black/40 p-2 rounded flex justify-between">
                      <span className="text-gray-500">Mensual:</span>
                      <span className="text-white font-bold">${p.monthly} USD</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#1f1f1f] flex justify-between items-center text-xs">
                    <span className="text-gray-500 font-mono">SOCIOS ACTIVOS: {p.usersCount}</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditingPlan({ ...p })}
                        className="bg-yellow-500/10 hover:bg-yellow-500 hover:text-black border border-yellow-500/20 text-yellow-500 text-[10px] font-bold px-2 py-1 rounded transition-colors cursor-pointer"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => setPlans(prev => prev.filter(item => item.id !== p.id))}
                        className="bg-red-500/10 hover:bg-red-500 hover:text-white border border-red-500/20 text-red-400 text-[10px] font-bold px-2 py-1 rounded transition-colors cursor-pointer"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------------
            TAB 4: PAGOS CRIPTOGRÁFICOS (DEPOSIT GATEWAY VALIDATOR)
            ---------------------------------------------------------------------- */}
        {activeTab === "payments" && (
          <div className="space-y-6">
            <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-2">Comprobación de Pagos y Depósitos Cripto</h3>
              <p className="text-xs text-gray-500">Audite, apruebe o rechace las transacciones cargadas por los socios. Configure estados y detecte transacciones sospechosas.</p>
            </div>

            <div className="bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#111] text-gray-500 uppercase font-bold text-[10px] border-b border-[#222]">
                      <th className="py-3 px-4">ID / Socio</th>
                      <th className="py-3 px-4">Plan Adquirido</th>
                      <th className="py-3 px-4">Criptomoneda / Red</th>
                      <th className="py-3 px-4">Monto Cargado</th>
                      <th className="py-3 px-4">Hash de Transacción (TXID)</th>
                      <th className="py-3 px-4">Estado</th>
                      <th className="py-3 px-4 text-right">Controles</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#181818]">
                    {payments.map((p) => (
                      <tr key={p.id} className="hover:bg-[#111]/30 transition-colors">
                        <td className="py-3.5 px-4 font-mono">
                          <span className="text-white font-bold">{p.id}</span>
                          <span className="block text-gray-500 text-[10px]">{p.date}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="text-gray-300 font-bold">{p.user}</span>
                          <span className="block text-gray-500 text-[10px]">{p.plan}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="text-yellow-500 font-bold">{p.coin}</span>
                          <span className="block text-gray-600 font-mono text-[9px] truncate max-w-xs">{p.address}</span>
                        </td>
                        <td className="py-3.5 px-4 text-white font-mono font-bold">
                          {p.amount}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-gray-400 text-[11px]">
                          <div className="flex items-center gap-1">
                            <span className="truncate max-w-xs">{p.txid}</span>
                            <button 
                              onClick={() => { navigator.clipboard.writeText(p.txid); alert("Copiado TXID"); }}
                              className="p-1 hover:bg-[#222] text-gray-500 hover:text-white rounded cursor-pointer"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            p.status === "Pending" ? "bg-yellow-500/10 text-yellow-500 border border-yellow-500/20" :
                            p.status === "Approved" ? "bg-green-500/10 text-green-400 border border-green-500/20" :
                            "bg-red-500/10 text-red-500 border border-red-500/20"
                          }`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => handlePaymentStatus(p.id, "Approved")}
                              className="bg-green-500/10 hover:bg-green-500 text-green-500 hover:text-white border border-green-500/20 text-[10px] font-bold px-2 py-1 rounded cursor-pointer"
                            >
                              Aprobar
                            </button>
                            <button
                              onClick={() => handlePaymentStatus(p.id, "Rejected")}
                              className="bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 text-[10px] font-bold px-2 py-1 rounded cursor-pointer"
                            >
                              Rechazar
                            </button>
                            <button
                              onClick={() => handlePaymentStatus(p.id, "Fraud")}
                              className="bg-red-950/40 hover:bg-red-600 text-red-400 hover:text-white text-[10px] font-bold px-2 py-1 rounded cursor-pointer"
                              title="Marcar Fraude"
                            >
                              Fraude
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------------
            TAB 5: ADMINISTRACIÓN DE WALLETS DE RECEPCIÓN
            ---------------------------------------------------------------------- */}
        {activeTab === "wallets" && (
          <div className="space-y-6">
            <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Billeteras de Recepción Administrativas</h3>
              <p className="text-xs text-gray-500 mt-1">Configure las direcciones públicas donde los socios envían sus pagos. Todos los cambios quedan auditados por motivos de seguridad.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Change addresses panel */}
              <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 font-mono border-b border-[#1f1f1f] pb-2">Direcciones Activas</h4>
                
                {Object.keys(wallets).map((cur) => (
                  <div key={cur} className="space-y-1.5">
                    <label className="block text-[10px] font-mono text-gray-500 font-bold">{cur}</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        defaultValue={wallets[cur]}
                        onBlur={(e) => handleSaveWalletAddress(cur, e.target.value)}
                        className="flex-1 bg-black border border-[#222] focus:border-[#D90429] rounded px-3 py-2 text-xs font-mono text-white outline-none"
                      />
                      <button 
                        onClick={() => { alert("Guardado de forma segura"); }}
                        className="bg-[#D90429]/10 hover:bg-[#D90429] text-[#D90429] hover:text-white px-3 py-1 text-xs font-mono font-bold rounded border border-[#D90429]/20 transition-all cursor-pointer"
                      >
                        Update
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Audit history */}
              <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 font-mono border-b border-[#1f1f1f] pb-2 mb-3">Historial de Auditoría de Billeteras</h4>
                  
                  <div className="space-y-3 divide-y divide-[#161616] max-h-[400px] overflow-y-auto">
                    {walletAudits.map((aud, idx) => (
                      <div key={idx} className="pt-2 text-[11px] font-mono text-gray-400 space-y-1">
                        <div className="flex justify-between font-bold text-white">
                          <span>Modificado por: {aud.admin}</span>
                          <span className="text-gray-500">{aud.date}</span>
                        </div>
                        <p>Divisa: <span className="text-[#D90429]">{aud.currency}</span></p>
                        <p className="text-gray-600 truncate">Anterior: {aud.oldAddress}</p>
                        <p className="text-green-400 truncate">Nueva: {aud.newAddress}</p>
                        <div className="flex justify-between text-[10px] text-gray-600">
                          <span>IP: {aud.ip}</span>
                          <span>Nav: {aud.browser}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#1a1a1a]">
                  <p className="text-[10px] text-gray-500 leading-relaxed">
                    * Solo los administradores con el rol de Super Administrador poseen los privilegios para modificar estas billeteras. Las actualizaciones fallidas dispararán alertas de seguridad automáticas.
                  </p>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------------
            TAB 6: GESTIÓN DE RETIROS (WITHDRAWALS GATEWAY)
            ---------------------------------------------------------------------- */}
        {activeTab === "withdrawals" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-[#0a0a0a] p-4 rounded-xl border border-[#1f1f1f]">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Solicitudes de Retiro de Fondos</h3>
                <p className="text-xs text-gray-500 mt-1">Autorice las solicitudes de envío de saldo acumulado de los socios de forma segura.</p>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => triggerDataExport("CSV", "Withdrawals Database")}
                  className="bg-zinc-800 hover:bg-zinc-700 text-xs text-gray-300 font-mono px-3 py-1.5 rounded cursor-pointer"
                >
                  Exportar CSV
                </button>
              </div>
            </div>

            <div className="bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#111] text-gray-500 uppercase font-bold text-[10px] border-b border-[#222]">
                      <th className="py-3 px-4">ID Retiro</th>
                      <th className="py-3 px-4">Socio / Email</th>
                      <th className="py-3 px-4">Monto Solicitado</th>
                      <th className="py-3 px-4">Billetera de Envío / Red</th>
                      <th className="py-3 px-4">Comisión Retenida</th>
                      <th className="py-3 px-4">Estado</th>
                      <th className="py-3 px-4 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#181818]">
                    {withdrawals.map((w) => (
                      <tr key={w.id} className="hover:bg-[#111]/30 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-white">{w.id}</td>
                        <td className="py-3.5 px-4">
                          <span className="text-gray-300 font-bold block">{w.user}</span>
                          <span className="text-[10px] text-gray-500 font-mono">{w.date}</span>
                        </td>
                        <td className="py-3.5 px-4 text-green-400 font-mono font-bold">{w.amount}</td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-gray-400">
                          <span className="text-[#D90429] font-bold block">{w.coin} ({w.network})</span>
                          <span>{w.wallet}</span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-gray-500">{w.fee}</td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            w.status === "Pending" ? "bg-yellow-500/10 text-yellow-500 border border-yellow-500/20" :
                            w.status === "Paid" ? "bg-green-500/10 text-green-400 border border-green-500/20" :
                            "bg-red-500/10 text-red-500 border border-red-500/20"
                          }`}>
                            {w.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex justify-end gap-1.5">
                            {w.status === "Pending" && (
                              <>
                                <button
                                  onClick={() => handleWithdrawalStatus(w.id, "Paid")}
                                  className="bg-green-500/10 hover:bg-green-500 text-green-500 hover:text-white text-[10px] font-bold px-2 py-1 rounded cursor-pointer"
                                >
                                  Pagar / Aprobar
                                </button>
                                <button
                                  onClick={() => handleWithdrawalStatus(w.id, "Rejected")}
                                  className="bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white text-[10px] font-bold px-2 py-1 rounded cursor-pointer"
                                >
                                  Rechazar
                                </button>
                              </>
                            )}
                            {w.status !== "Pending" && (
                              <span className="text-gray-600 text-[10px] font-mono">Procesado</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------------
            TAB 7: GESTIÓN DE REFERIDOS (MULTILEVEL NETWORK)
            ---------------------------------------------------------------------- */}
        {activeTab === "referrals" && (
          <div className="space-y-6">
            <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Red de Mercadeo y Árbol de Referidos</h3>
              <p className="text-xs text-gray-500 mt-1">Supervise la estructura multinivel del sistema de referidos, comisiones pagadas y usuarios patrocinados.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Referral stats */}
              <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl space-y-4">
                <h4 className="text-xs font-bold uppercase text-gray-400 font-mono">Métricas de Afiliados</h4>
                
                <div className="space-y-3 font-mono text-xs">
                  <div className="bg-black/60 p-3 rounded flex justify-between">
                    <span className="text-gray-500">Comisiones Pagadas:</span>
                    <span className="text-green-400 font-bold">$12,450.00 USD</span>
                  </div>
                  <div className="bg-black/60 p-3 rounded flex justify-between">
                    <span className="text-gray-500">Usuarios por Afiliados:</span>
                    <span className="text-white font-bold">{Math.round(users.length * 0.42)}</span>
                  </div>
                  <div className="bg-black/60 p-3 rounded flex justify-between">
                    <span className="text-gray-500">Nivel de Red Máximo:</span>
                    <span className="text-yellow-500 font-bold">Nivel 3 (Configurable)</span>
                  </div>
                </div>

                <div className="pt-2">
                  <p className="text-[10px] text-gray-500 leading-relaxed">
                    Las bonificaciones de afiliados se acreditan automáticamente en tiempo real en la billetera de USD del patrocinador cada vez que un referido adquiere un plan de hashrate VIP.
                  </p>
                </div>
              </div>

              {/* Visual SVG Network Map */}
              <div className="lg:col-span-2 bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase text-gray-400 font-mono mb-4">Esquema del Árbol de Referidos (Estructura de Red)</h4>
                  
                  {/* Custom SVG Drawing representing network tree */}
                  <div className="w-full h-48 bg-black/80 rounded-xl border border-[#1f1f1f] relative overflow-hidden flex items-center justify-center">
                    <svg className="w-full h-full text-[#D90429]" viewBox="0 0 400 200">
                      {/* Tree branches */}
                      <line x1="200" y1="40" x2="100" y2="100" stroke="#D90429" strokeWidth="1.5" strokeOpacity="0.5" />
                      <line x1="200" y1="40" x2="300" y2="100" stroke="#D90429" strokeWidth="1.5" strokeOpacity="0.5" />
                      <line x1="100" y1="100" x2="50" y2="160" stroke="#D90429" strokeWidth="1.5" strokeOpacity="0.3" />
                      <line x1="100" y1="100" x2="150" y2="160" stroke="#D90429" strokeWidth="1.5" strokeOpacity="0.3" />
                      
                      {/* Master Node */}
                      <circle cx="200" cy="40" r="10" fill="#D90429" />
                      <text x="200" y="25" fill="#fff" fontSize="8" fontFamily="monospace" textAnchor="middle">SUPERADMIN</text>

                      {/* Level 1 Nodes */}
                      <circle cx="100" cy="100" r="8" fill="#fff" stroke="#D90429" strokeWidth="2" />
                      <text x="100" y="88" fill="#aaa" fontSize="8" fontFamily="monospace" textAnchor="middle">derickfeliz844@gmail.com</text>

                      <circle cx="300" cy="100" r="8" fill="#777" />
                      <text x="300" y="88" fill="#777" fontSize="8" fontFamily="monospace" textAnchor="middle">Socio_B</text>

                      {/* Level 2 Nodes */}
                      <circle cx="50" cy="160" r="6" fill="#D90429" fillOpacity="0.7" />
                      <text x="50" y="150" fill="#777" fontSize="7" fontFamily="monospace" textAnchor="middle">Referido_L2_A</text>

                      <circle cx="150" cy="160" r="6" fill="#D90429" fillOpacity="0.7" />
                      <text x="150" y="150" fill="#777" fontSize="7" fontFamily="monospace" textAnchor="middle">Referido_L2_B</text>
                    </svg>
                  </div>
                </div>

                <div className="pt-2 text-right">
                  <span className="text-[10px] text-gray-500 font-mono">Actualizado continuamente • Sincronización Real</span>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------------
            TAB 8: GESTIÓN FINANCIERA (LEDGER)
            ---------------------------------------------------------------------- */}
        {activeTab === "financial" && (
          <div className="space-y-6">
            <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Libro de Balances y Flujo Financiero</h3>
              <p className="text-xs text-gray-500 mt-1">Configure, revise y descargue reportes consolidados del balance general de ventas, gastos del pool, y comisiones de referidos pagadas.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl text-center">
                <p className="text-xs text-gray-500 uppercase font-bold tracking-widest font-mono">VENTAS BRUTAS</p>
                <p className="text-3xl font-extrabold text-green-400 mt-2">${annualProfitSim.toLocaleString()}</p>
                <span className="text-[10px] text-gray-600 block mt-1">100% depositado en Vault</span>
              </div>
              <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl text-center">
                <p className="text-xs text-gray-500 uppercase font-bold tracking-widest font-mono">COMISIONES AFILIADOS</p>
                <p className="text-3xl font-extrabold text-yellow-500 mt-2">$12,450.00</p>
                <span className="text-[10px] text-gray-600 block mt-1">2.4% sobre volumen</span>
              </div>
              <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl text-center">
                <p className="text-xs text-gray-500 uppercase font-bold tracking-widest font-mono">GASTOS OPERATIVOS (POOL)</p>
                <p className="text-3xl font-extrabold text-[#D90429] mt-2">$3,420.00</p>
                <span className="text-[10px] text-gray-600 block mt-1">Electricidad de ASIC + servidores</span>
              </div>
            </div>

            {/* Export options */}
            <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl text-center space-y-4">
              <h4 className="text-xs font-bold uppercase text-gray-400 font-mono">Generador de Documentos para Contabilidad</h4>
              <p className="text-xs text-gray-500">Seleccione el formato preferido para descargar el informe contable auditado.</p>
              
              <div className="flex justify-center gap-4">
                <button 
                  onClick={() => triggerDataExport("Excel", "General Financial Ledger")}
                  className="bg-green-600 hover:bg-green-500 text-white px-5 py-2.5 rounded-lg text-xs font-bold uppercase cursor-pointer"
                >
                  Exportar a Excel (.xlsx)
                </button>
                <button 
                  onClick={() => triggerDataExport("CSV", "Financial Cash Flow")}
                  className="bg-[#111] hover:bg-[#222] border border-[#222] text-gray-200 px-5 py-2.5 rounded-lg text-xs font-bold uppercase cursor-pointer"
                >
                  Exportar a CSV (.csv)
                </button>
                <button 
                  onClick={() => triggerDataExport("PDF", "Consolidated Audit Report")}
                  className="bg-red-600 hover:bg-red-500 text-white px-5 py-2.5 rounded-lg text-xs font-bold uppercase cursor-pointer"
                >
                  Exportar a PDF (.pdf)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------------
            TAB 9: REPORTES AUTOMÁTICOS CON FILTROS
            ---------------------------------------------------------------------- */}
        {activeTab === "reports" && (
          <div className="space-y-6">
            <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Filtro de Reportes de Auditoría</h3>
              <p className="text-xs text-gray-500 mt-1">Filtre y extraiga data consolidada de la base de datos de socios en base a rangos de fechas, estatus o tipo de criptomoneda.</p>
            </div>

            <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl">
              <form className="grid grid-cols-1 md:grid-cols-4 gap-4" onSubmit={(e) => { e.preventDefault(); alert("Filtros aplicados"); }}>
                <div>
                  <label className="block text-[10px] font-mono text-gray-500 font-bold mb-1">RANGO DE FECHA</label>
                  <select className="w-full bg-black border border-[#222] rounded px-3 py-2 text-xs text-white outline-none">
                    <option>Hoy</option>
                    <option>Últimos 7 días</option>
                    <option>Últimos 30 días</option>
                    <option>Todo el histórico</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-gray-500 font-bold mb-1">ESTADO DEL SOCIO</label>
                  <select className="w-full bg-black border border-[#222] rounded px-3 py-2 text-xs text-white outline-none">
                    <option>Todos</option>
                    <option>Solo Activos</option>
                    <option>Solo Bloqueados / Suspendidos</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-gray-500 font-bold mb-1">MONEDA PREFERIDA</label>
                  <select className="w-full bg-black border border-[#222] rounded px-3 py-2 text-xs text-white outline-none">
                    <option>Todas</option>
                    <option>USDT TRC20</option>
                    <option>BTC</option>
                    <option>SOL</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <button 
                    type="submit"
                    className="w-full bg-[#D90429] hover:bg-red-600 text-white py-2.5 rounded text-xs font-bold uppercase transition-colors cursor-pointer"
                  >
                    Generar Reporte Personalizado
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------------
            TAB 10: CENTRO DE NOTIFICACIONES (PUSH, EMAIL & BROADCAST)
            ---------------------------------------------------------------------- */}
        {activeTab === "notifications" && (
          <div className="space-y-6">
            <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Canal de Notificaciones de Socios</h3>
              <p className="text-xs text-gray-500 mt-1">Envíe mensajes de correo, notificaciones push inmediatas o avisos a grupos segmentados de socios registrados.</p>
            </div>

            <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-6 rounded-xl max-w-2xl mx-auto">
              {notifStatus === "success" && (
                <div className="mb-4 bg-green-950/20 border border-green-900/40 text-green-300 p-3 rounded-lg text-xs font-mono font-bold">
                  ✓ Mensaje difundido de forma exitosa a toda la base de socios activos.
                </div>
              )}
              {notifStatus === "loading" && (
                <div className="mb-4 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 p-3 rounded-lg text-xs font-mono font-bold animate-pulse">
                  Difundiendo aviso... Por favor espere.
                </div>
              )}

              <form onSubmit={handleSendNotification} className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1.5 font-mono">Segmento Destinatario</label>
                  <select 
                    value={notifTarget}
                    onChange={(e) => setNotifTarget(e.target.value)}
                    className="w-full bg-black border border-[#222] focus:border-[#D90429] rounded-lg px-3 py-2 text-xs text-white outline-none"
                  >
                    <option value="all">Todos los Socios ({users.length})</option>
                    <option value="vip">Solo Socios VIP (Con hashrate de minería)</option>
                    <option value="single">Un socio específico (Por Email)</option>
                  </select>
                </div>

                {notifTarget === "single" && (
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1.5 font-mono">Email del Socio</label>
                    <input 
                      type="email" 
                      required
                      placeholder="ejemplo@correo.com"
                      value={notifTargetUser}
                      onChange={(e) => setNotifTargetUser(e.target.value)}
                      className="w-full bg-black border border-[#222] focus:border-[#D90429] rounded-lg px-3 py-2 text-xs text-white outline-none font-mono"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1.5 font-mono">Canal de Envío</label>
                  <select 
                    value={notifChannel}
                    onChange={(e) => setNotifChannel(e.target.value)}
                    className="w-full bg-black border border-[#222] focus:border-[#D90429] rounded-lg px-3 py-2 text-xs text-white outline-none"
                  >
                    <option value="all">Push en Plataforma + Email Automático</option>
                    <option value="push">Push Solo (Aviso en tiempo real)</option>
                    <option value="email">Email Solo</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1.5 font-mono">Título del Aviso</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Mantenimiento de Nodo / Promoción"
                    value={notifTitle}
                    onChange={(e) => setNotifTitle(e.target.value)}
                    className="w-full bg-black border border-[#222] focus:border-[#D90429] rounded-lg px-3 py-2.5 text-xs text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1.5 font-mono">Mensaje de Difusión</label>
                  <textarea 
                    rows={4}
                    required
                    placeholder="Detalles sobre el aviso..."
                    value={notifMessage}
                    onChange={(e) => setNotifMessage(e.target.value)}
                    className="w-full bg-black border border-[#222] focus:border-[#D90429] rounded-lg px-3 py-2 text-xs text-white outline-none"
                  />
                </div>

                <div className="pt-2">
                  <button 
                    type="submit"
                    className="w-full bg-[#D90429] hover:bg-red-600 text-white py-2.5 rounded-lg text-xs font-bold uppercase tracking-widest cursor-pointer"
                  >
                    Transmitir Notificación de Red
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------------
            TAB 11: MATRIZ DE PERMISOS POR ROLES (RBAC)
            ---------------------------------------------------------------------- */}
        {activeTab === "roles" && (
          <div className="space-y-6">
            <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Control de Roles y Matriz de Permisos (RBAC)</h3>
              <p className="text-xs text-gray-500 mt-1">Configure los permisos asignados a cada nivel de cuenta administrativa en la plataforma.</p>
            </div>

            <div className="bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#111] text-gray-500 uppercase font-bold text-[10px] border-b border-[#222]">
                      <th className="py-3 px-4">Rol Administrativo</th>
                      <th className="py-3 px-4 text-center">Acceso General</th>
                      <th className="py-3 px-4 text-center">Editar Socios</th>
                      <th className="py-3 px-4 text-center">Aprobar Pagos</th>
                      <th className="py-3 px-4 text-center">Billeteras Vault</th>
                      <th className="py-3 px-4 text-center">Config Sitio</th>
                      <th className="py-3 px-4 text-center">Logs Auditoría</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#181818]">
                    {rolesList.map((r, i) => (
                      <tr key={i} className="hover:bg-[#111]/30 transition-colors">
                        <td className="py-3.5 px-4">
                          <span className={`px-2.5 py-1 rounded text-xs font-bold ${r.color}`}>
                            {r.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <input type="checkbox" defaultChecked={r.perms.view} className="w-4 h-4 rounded text-[#D90429] bg-black border border-[#222]" />
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <input type="checkbox" defaultChecked={r.perms.edit_users} className="w-4 h-4 rounded text-[#D90429] bg-black border border-[#222]" />
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <input type="checkbox" defaultChecked={r.perms.payments} className="w-4 h-4 rounded text-[#D90429] bg-black border border-[#222]" />
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <input type="checkbox" defaultChecked={r.perms.wallets} className="w-4 h-4 rounded text-[#D90429] bg-black border border-[#222]" />
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <input type="checkbox" defaultChecked={r.perms.config} className="w-4 h-4 rounded text-[#D90429] bg-black border border-[#222]" />
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <input type="checkbox" defaultChecked={r.perms.logs} className="w-4 h-4 rounded text-[#D90429] bg-black border border-[#222]" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------------
            TAB 12: LOGS DE SEGURIDAD (SECURITY AUDIT)
            ---------------------------------------------------------------------- */}
        {activeTab === "security" && (
          <div className="space-y-6">
            <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Centro de Seguridad & Telemetría IPS</h3>
              <p className="text-xs text-gray-500 mt-1">Historial detallado de alertas de sistema, intentos fallidos de login y lista blanca de IPs administrativas.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Security Alerts */}
              <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl space-y-4">
                <h4 className="text-xs font-bold uppercase text-gray-400 font-mono border-b border-[#1f1f1f] pb-2">Eventos de Seguridad Recientes</h4>
                
                <div className="space-y-3">
                  {securityAlarms.map((a) => (
                    <div key={a.id} className="bg-black/60 p-3 rounded-lg border border-[#1a1a1a] text-xs font-mono space-y-1">
                      <div className="flex justify-between font-bold text-white">
                        <span className="text-orange-500">[{a.type}]</span>
                        <span className="text-gray-500">{a.date}</span>
                      </div>
                      <p className="text-gray-300">{a.details}</p>
                      <div className="flex justify-between text-[10px] text-gray-500 pt-1">
                        <span>Origen IP: {a.ip}</span>
                        <span className="text-yellow-500 font-bold">{a.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* IP Whitelist */}
              <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl space-y-4">
                <h4 className="text-xs font-bold uppercase text-gray-400 font-mono border-b border-[#1f1f1f] pb-2">Lista Blanca de IPs Administrativas (IP Whitelist)</h4>
                
                <div className="space-y-2">
                  {ipWhitelists.map((ip, i) => (
                    <div key={i} className="flex justify-between items-center bg-black/60 px-3 py-2 rounded border border-[#1a1a1a] font-mono text-xs">
                      <span className="text-white">{ip}</span>
                      <button 
                        onClick={() => setIpWhitelists(prev => prev.filter(item => item !== ip))}
                        className="text-red-500 hover:text-red-400 text-[10px] font-bold"
                      >
                        Quitar
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 pt-2">
                  <input 
                    type="text" 
                    placeholder="Nueva IP (ej: 84.14.92.11)" 
                    value={newIpWhitelist}
                    onChange={(e) => setNewIpWhitelist(e.target.value)}
                    className="flex-1 bg-black border border-[#222] focus:border-[#D90429] rounded px-3 py-2 text-xs font-mono text-white outline-none"
                  />
                  <button 
                    onClick={() => {
                      if (newIpWhitelist) {
                        setIpWhitelists(prev => [...prev, newIpWhitelist]);
                        setNewIpWhitelist("");
                      }
                    }}
                    className="bg-[#D90429] hover:bg-red-600 text-white text-xs px-4 rounded font-mono font-bold cursor-pointer"
                  >
                    Agregar IP
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------------
            TAB 13: CONFIGURACIÓN GENERAL DEL SISTEMA
            ---------------------------------------------------------------------- */}
        {activeTab === "system-settings" && (
          <div className="space-y-6">
            <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-5 rounded-xl">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Configuración Global de la Plataforma</h3>
              <p className="text-xs text-gray-500 mt-1">Edite los parámetros fundamentales del sitio, límites de referidos, comisiones de retiros y credenciales SMTP.</p>
            </div>

            <div className="bg-[#0a0a0a] border border-[#1f1f1f] p-6 rounded-xl max-w-xl mx-auto space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Nombre de la Plataforma</label>
                <input 
                  type="text" 
                  value={siteSettings.siteName}
                  onChange={(e) => setSiteSettings(prev => ({ ...prev, siteName: e.target.value }))}
                  className="w-full bg-black border border-[#222] rounded px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Tasa de Comisión de Retiro (%)</label>
                <input 
                  type="text" 
                  value={siteSettings.commissionRate}
                  onChange={(e) => setSiteSettings(prev => ({ ...prev, commissionRate: e.target.value }))}
                  className="w-full bg-black border border-[#222] rounded px-3 py-2 text-xs font-mono text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Servidor SMTP de Correo</label>
                <input 
                  type="text" 
                  value={siteSettings.smtpHost}
                  onChange={(e) => setSiteSettings(prev => ({ ...prev, smtpHost: e.target.value }))}
                  className="w-full bg-black border border-[#222] rounded px-3 py-2 text-xs font-mono text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Palabras Claves SEO</label>
                <input 
                  type="text" 
                  value={siteSettings.seoKeywords}
                  onChange={(e) => setSiteSettings(prev => ({ ...prev, seoKeywords: e.target.value }))}
                  className="w-full bg-black border border-[#222] rounded px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div className="flex justify-between items-center bg-black/60 p-3 rounded border border-[#222] mt-4">
                <div>
                  <span className="text-xs font-bold text-white block">Modo Mantenimiento General</span>
                  <span className="text-[10px] text-gray-500">Bloquea temporalmente el acceso general de usuarios.</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={siteSettings.maintenance}
                  onChange={(e) => setSiteSettings(prev => ({ ...prev, maintenance: e.target.checked }))}
                  className="w-4 h-4 rounded text-[#D90429] bg-black border border-[#222]"
                />
              </div>

              <div className="pt-4 border-t border-[#1f1f1f] text-right">
                <button 
                  onClick={() => { alert("Configuración guardada de manera segura."); }}
                  className="bg-[#D90429] hover:bg-red-600 text-white px-5 py-2 rounded text-xs font-bold uppercase cursor-pointer"
                >
                  Guardar Configuración
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* ----------------------------------------------------------------------
          MODALS ZONE: MODULAR USER AND PLAN CREATORS/EDITORS
          ---------------------------------------------------------------------- */}
      
      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#0a0a0a] border border-[#222] w-full max-w-md p-6 rounded-xl space-y-4">
            <h3 className="text-lg font-bold text-white border-b border-[#1f1f1f] pb-2 uppercase tracking-wide">Ficha Técnica de Socio</h3>
            
            <form onSubmit={handleUpdateUser} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-500 mb-1">Nombre Completo</label>
                <input 
                  type="text" 
                  value={editUserForm?.name || ""} 
                  onChange={e => setEditUserForm({ ...editUserForm, name: e.target.value })}
                  className="w-full bg-black border border-[#222] rounded px-3 py-2 text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-500 mb-1">Correo Electrónico</label>
                <input 
                  type="email" 
                  value={editUserForm?.email || ""} 
                  onChange={e => setEditUserForm({ ...editUserForm, email: e.target.value })}
                  className="w-full bg-black border border-[#222] rounded px-3 py-2 text-white outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-gray-500 mb-1">Teléfono</label>
                <input 
                  type="text" 
                  value={editUserForm?.phone || ""} 
                  onChange={e => setEditUserForm({ ...editUserForm, phone: e.target.value })}
                  className="w-full bg-black border border-[#222] rounded px-3 py-2 text-white outline-none font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-gray-500 mb-1">Saldo USD</label>
                  <input 
                    type="number" 
                    value={editUserForm?.balance ?? 0} 
                    onChange={e => setEditUserForm({ ...editUserForm, balance: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-black border border-[#222] rounded px-3 py-2 text-white outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">ASIC Hashrate (TH/s)</label>
                  <input 
                    type="number" 
                    value={editUserForm?.hashrate ?? 0} 
                    onChange={e => setEditUserForm({ ...editUserForm, hashrate: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-black border border-[#222] rounded px-3 py-2 text-white outline-none font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-4 pt-3 border-t border-[#1f1f1f]">
                <button
                  type="button"
                  onClick={() => { setEditingUser(null); setEditUserForm(null); }}
                  className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white py-2 rounded text-xs uppercase cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#D90429] hover:bg-red-600 text-white py-2 rounded text-xs uppercase font-bold cursor-pointer"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Plan Modal */}
      {editingPlan && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#0a0a0a] border border-[#222] w-full max-w-md p-6 rounded-xl space-y-4">
            <h3 className="text-lg font-bold text-white border-b border-[#1f1f1f] pb-2 uppercase tracking-wide">Editar Plan de Minería</h3>
            
            <form onSubmit={handleSavePlan} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-500 mb-1">Nombre del Plan</label>
                <input 
                  type="text" 
                  value={editingPlan.name} 
                  onChange={e => setEditingPlan({ ...editingPlan, name: e.target.value })}
                  className="w-full bg-black border border-[#222] rounded px-3 py-2 text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-gray-500 mb-1">Precio (USD)</label>
                  <input 
                    type="number" 
                    value={editingPlan.price} 
                    onChange={e => setEditingPlan({ ...editingPlan, price: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-black border border-[#222] rounded px-3 py-2 text-white outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">ROI (%)</label>
                  <input 
                    type="text" 
                    value={editingPlan.roi} 
                    onChange={e => setEditingPlan({ ...editingPlan, roi: e.target.value })}
                    className="w-full bg-black border border-[#222] rounded px-3 py-2 text-white outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-gray-500 mb-1">Rendimiento Diario</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={editingPlan.daily} 
                    onChange={e => setEditingPlan({ ...editingPlan, daily: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-black border border-[#222] rounded px-3 py-2 text-white outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">Rendimiento Mensual</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={editingPlan.monthly} 
                    onChange={e => setEditingPlan({ ...editingPlan, monthly: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-black border border-[#222] rounded px-3 py-2 text-white outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-500 mb-1">Descripción</label>
                <textarea 
                  rows={2}
                  value={editingPlan.description} 
                  onChange={e => setEditingPlan({ ...editingPlan, description: e.target.value })}
                  className="w-full bg-black border border-[#222] rounded px-3 py-2 text-white outline-none"
                />
              </div>

              <div className="flex gap-3 mt-4 pt-3 border-t border-[#1f1f1f]">
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white py-2 rounded text-xs uppercase cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#D90429] hover:bg-red-600 text-white py-2 rounded text-xs uppercase font-bold cursor-pointer"
                >
                  Guardar Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
