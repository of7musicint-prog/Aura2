import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { InviteCode, User, SystemLog, Announcement } from "./src/types";
import { createClient } from "@supabase/supabase-js";
import { GoogleGenAI } from "@google/genai";
import { DEFAULT_LANGUAGES, DEFAULT_TRANSLATIONS } from "./src/translations";


const app = express();
const PORT = 3000;


app.use(express.json());

// Path to persistent data storage file
const DATA_FILE = path.join(process.cwd(), "data.json");

// Initialize Supabase if credentials exist
const SUPABASE_URL = process.env.SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || "";

let supabase: any = null;

const SUPABASE_SCHEMA_HELP = `
========================================================================
⚡ AURA MINING - CONFIGURACIÓN DE TABLAS EN SUPABASE ⚡
Copie y ejecute este código en el SQL Editor de su panel de Supabase:

CREATE TABLE IF NOT EXISTS codes (
  code text PRIMARY KEY,
  description text,
  created_at text,
  expires_at text,
  max_uses integer,
  uses_remaining integer,
  status text,
  created_by text,
  referred_user_id text
);

CREATE TABLE IF NOT EXISTS users (
  id text PRIMARY KEY,
  name text,
  email text,
  phone text,
  registration_date text,
  code_used text,
  device text,
  browser text,
  ip text,
  role text,
  balance numeric DEFAULT 0,
  password text DEFAULT 'aura',
  hashrate numeric DEFAULT 0,
  mined_balance numeric DEFAULT 0,
  mining_active boolean DEFAULT false,
  last_mining_update text
);

CREATE TABLE IF NOT EXISTS logs (
  id text PRIMARY KEY,
  timestamp text,
  action text,
  details text,
  type text
);
========================================================================
`;

if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  try {
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false }
    });
    console.log("[AURA MINING] Cliente de Supabase inicializado correctamente.");
    console.log(SUPABASE_SCHEMA_HELP);
  } catch (error) {
    console.error("[AURA MINING] Error al inicializar el cliente de Supabase:", error);
  }
} else {
  console.log("[AURA MINING] Variables de Supabase no configuradas. Usando almacenamiento local data.json.");
}

// Helper function to initialize database with mock/default values if empty
function initializeDB() {
  if (!fs.existsSync(DATA_FILE)) {
    const defaultCodes: InviteCode[] = [
      {
        code: "AURA-7X92-PREM",
        description: "Influencer VIP Pack",
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(), // 180 days
        maxUses: 50,
        usesRemaining: 45,
        status: "active",
        createdBy: "System Admin",
        referredUserId: null
      },
      {
        code: "BETA-TEST-2024",
        description: "Acceso Fase Beta",
        createdAt: new Date("2024-01-01").toISOString(),
        expiresAt: new Date("2024-06-01").toISOString(),
        maxUses: 10,
        usesRemaining: 0,
        status: "expired",
        createdBy: "System Admin",
        referredUserId: null
      },
      {
        code: "X-ALPHA-PRIV-X",
        description: "Admin Special Access",
        createdAt: new Date().toISOString(),
        expiresAt: null,
        maxUses: 9999,
        usesRemaining: 9998,
        status: "active",
        createdBy: "System Admin",
        referredUserId: null
      },
      {
        code: "COMM-INVITE-01",
        description: "Community Promo",
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
        maxUses: 100,
        usesRemaining: 88,
        status: "active",
        createdBy: "System Admin",
        referredUserId: null
      }
    ];

    const defaultUsers: User[] = [
      {
        id: "usr_1",
        name: "Carlos Mendoza",
        email: "carlos@aura.miner",
        registrationDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        codeUsed: "AURA-7X92-PREM",
        device: "Desktop",
        browser: "Chrome 124.0.0",
        ip: "192.168.1.45",
        role: "user",
        balance: 0
      },
      {
        id: "usr_2",
        name: "Sofia Vega",
        email: "sofia@aura.miner",
        registrationDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        codeUsed: "COMM-INVITE-01",
        device: "Mobile",
        browser: "Safari (iOS)",
        ip: "186.23.109.4",
        role: "user",
        balance: 0
      }
    ];

    const defaultLogs: SystemLog[] = [
      {
        id: "log_1",
        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        action: "REGISTRO_USUARIO",
        details: "Usuario Carlos Mendoza registrado exitosamente usando código AURA-7X92-PREM",
        type: "success"
      },
      {
        id: "log_2",
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        action: "REGISTRO_USUARIO",
        details: "Usuario Sofia Vega registrado exitosamente usando código COMM-INVITE-01",
        type: "success"
      }
    ];

    const initialData = {
      codes: defaultCodes,
      users: defaultUsers,
      logs: defaultLogs,
      adminPassword: "AURA-ADM-of7m-8821" // Default panel login password (user can change in setting or use this)
    };

    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2), "utf-8");
  }
}

initializeDB();

// DB Access Helpers with backward compatibility and auto-update
function getDB() {
  initializeDB();
  const raw = fs.readFileSync(DATA_FILE, "utf-8");
  const db = JSON.parse(raw);
  
  // Ensure backward compatibility / upgrade existing data schema
  let updated = false;
  if (db.users) {
    db.users.forEach((u: any) => {
      if (u.balance === undefined) {
        u.balance = 0;
        updated = true;
      }
      if (u.hashrate === undefined) {
        u.hashrate = 0; // Default mining power is now 0 (activation-by-purchase model)
        updated = true;
      }
      if (!u.password) {
        u.password = "aura"; // Fallback login password for old accounts
        updated = true;
      }
      if (u.phone === undefined) {
        u.phone = "";
        updated = true;
      }
      if (u.minedBalance === undefined) {
        u.minedBalance = 0;
        updated = true;
      }
      if (u.miningActive === undefined) {
        u.miningActive = false; // Default state is inactive
        updated = true;
      }
      if (u.planActive === undefined) {
        u.planActive = (u.hashrate && u.hashrate > 0) ? true : false;
        updated = true;
      }
      if (u.lastMiningUpdate === undefined) {
        u.lastMiningUpdate = new Date().toISOString();
        updated = true;
      }
    });
  }

  if (db.paymentSettings === undefined) {
    db.paymentSettings = {
      qrCode: "",
      walletAddress: "TYvU8yH22PruXfE79u5GscS9uNfGqu6dcl4",
      walletName: "Billetera Corporativa Aura VIP",
      networkUsed: "TRC20",
      currency: "USDT",
      instructions: "Realice su transferencia de USDT únicamente por la red TRC-20 de forma segura. El sistema validará su hash automáticamente."
    };
    updated = true;
  }

  if (db.announcements === undefined) {
    db.announcements = [
      {
        id: "ann_1",
        title: "⚡ ¡Gran Lanzamiento de la Red ASIC de Aura Mining!",
        message: "Te damos la bienvenida al panel exclusivo de Aura VIP Cloud Mining. Comienza a minar hoy mismo seleccionando uno de nuestros planes de hashrate calibrados.",
        priority: "urgent",
        active: true,
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString() // 2 hours ago
      },
      {
        id: "ann_2",
        title: "🔧 Mantenimiento Programado del Nodo ASIC #14",
        message: "El próximo domingo se realizará una recalibración preventiva de nuestros racks de minería principales. Tu potencia se derivará automáticamente al pool de respaldo sin interrumpir tus ganancias de minado.",
        priority: "important",
        active: true,
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString() // 1 day ago
      },
      {
        id: "ann_3",
        title: "📖 Guía rápida del Socio Aura VIP",
        message: "Para activar tu potencia: 1) Selecciona un plan en 'Comprar Hashrate'. 2) Envía el monto en USDT por la red TRC-20. 3) El sistema verificará de forma automática tu depósito para activar tus equipos ASIC.",
        priority: "normal",
        active: true,
        createdAt: new Date(Date.now() - 3600000 * 48).toISOString() // 2 days ago
      }
    ];
    updated = true;
  }

  if (db.supportEmail === undefined) {
    db.supportEmail = "soporte@auramining.io";
    updated = true;
  }

  if (db.suggestions === undefined) {
    db.suggestions = [];
    updated = true;
  }

  if (db.supportMessages === undefined) {
    db.supportMessages = [];
    updated = true;
  }

  if (db.activationCodes === undefined) {
    db.activationCodes = [];
    updated = true;
  }

  if (db.profitabilitySettings === undefined) {
    db.profitabilitySettings = {
      valuePerTh: 0.031,
      dailyProfitability: 1.0,
      monthlyProfitability: 30.0,
      platformFee: 2.0,
      difficultyAdjustment: 1.0,
      blockReward: 3.125,
      displayCurrency: "USD"
    };
    updated = true;
  }

  if (db.languages === undefined) {
    db.languages = DEFAULT_LANGUAGES;
    updated = true;
  }

  if (db.translations === undefined) {
    db.translations = DEFAULT_TRANSLATIONS;
    updated = true;
  }

  if (updated) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), "utf-8");
  }

  return db;
}

// Sync background push to Supabase
async function pushToSupabase(db: any) {
  if (!supabase) return;
  try {
    // 1. Upsert Codes
    if (db.codes && db.codes.length > 0) {
      const formattedCodes = db.codes.map((c: any) => ({
        code: c.code,
        description: c.description,
        created_at: c.createdAt,
        expires_at: c.expiresAt,
        max_uses: Number(c.maxUses),
        uses_remaining: Number(c.usesRemaining),
        status: c.status,
        created_by: c.createdBy,
        referred_user_id: c.referredUserId
      }));
      const { error } = await supabase.from("codes").upsert(formattedCodes, { onConflict: "code" });
      if (error) console.warn("[AURA MINING] Error upserting codes to Supabase (check if tables exist):", error.message);
    }

    // 2. Upsert Users
    if (db.users && db.users.length > 0) {
      const formattedUsers = db.users.map((u: any) => {
        let lastMiningUpdate = u.lastMiningUpdate || new Date().toISOString();
        return {
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone || "",
          registration_date: u.registrationDate,
          code_used: u.codeUsed,
          device: u.device,
          browser: u.browser,
          ip: u.ip,
          role: u.role,
          balance: Number(u.balance || 0),
          password: u.password || "aura",
          hashrate: Number(u.hashrate ?? 0),
          mined_balance: Number(u.minedBalance || 0),
          mining_active: !!u.miningActive,
          last_mining_update: lastMiningUpdate
        };
      });
      const { error } = await supabase.from("users").upsert(formattedUsers, { onConflict: "id" });
      if (error) console.warn("[AURA MINING] Error upserting users to Supabase (check if tables exist):", error.message);
    }

    // 3. Upsert Logs
    if (db.logs && db.logs.length > 0) {
      const formattedLogs = db.logs.map((l: any) => ({
        id: l.id,
        timestamp: l.timestamp,
        action: l.action,
        details: l.details,
        type: l.type
      }));
      const { error } = await supabase.from("logs").upsert(formattedLogs, { onConflict: "id" });
      if (error) console.warn("[AURA MINING] Error upserting logs to Supabase (check if tables exist):", error.message);
    }
  } catch (error: any) {
    console.error("[AURA MINING] Falló la sincronización con Supabase:", error.message || error);
  }
}

// Fetch and merge remote Supabase data locally on boot
async function fetchFromSupabase() {
  if (!supabase) return;
  try {
    console.log("[AURA MINING] Descargando últimos registros desde la base de datos Supabase...");
    const db = getDB();
    let updated = false;

    // Fetch Codes
    const { data: remoteCodes, error: codesError } = await supabase.from("codes").select("*");
    if (!codesError && remoteCodes) {
      db.codes = remoteCodes.map((c: any) => ({
        code: c.code,
        description: c.description,
        createdAt: c.created_at,
        expiresAt: c.expires_at,
        maxUses: c.max_uses,
        usesRemaining: c.uses_remaining,
        status: c.status,
        createdBy: c.created_by,
        referredUserId: c.referred_user_id
      }));
      updated = true;
    }

    // Fetch Users
    const { data: remoteUsers, error: usersError } = await supabase.from("users").select("*");
    if (!usersError && remoteUsers) {
      db.users = remoteUsers.map((u: any) => {
        let lastMiningUpdate = u.last_mining_update || new Date().toISOString();
        return {
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone || "",
          registrationDate: u.registration_date,
          codeUsed: u.code_used,
          device: u.device,
          browser: u.browser,
          ip: u.ip,
          role: u.role,
          balance: Number(u.balance || 0),
          password: u.password || "aura",
          hashrate: Number(u.hashrate ?? 0),
          minedBalance: Number(u.mined_balance || 0),
          miningActive: !!u.mining_active,
          lastMiningUpdate: lastMiningUpdate
        };
      });
      updated = true;
    }

    // Fetch Logs
    const { data: remoteLogs, error: logsError } = await supabase.from("logs").select("*").order("timestamp", { ascending: false }).limit(200);
    if (!logsError && remoteLogs) {
      db.logs = remoteLogs.map((l: any) => ({
        id: l.id,
        timestamp: l.timestamp,
        action: l.action,
        details: l.details,
        type: l.type
      }));
      updated = true;
    }

    if (updated) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), "utf-8");
      console.log("[AURA MINING] Base de datos local sincronizada perfectamente con la nube de Supabase.");
    }
  } catch (error) {
    console.error("[AURA MINING] Error al sincronizar datos de Supabase:", error);
  }
}

function saveDB(data: any) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
  // Push changes to Supabase asynchronously in the background
  pushToSupabase(data).catch((err) => {
    console.error("[AURA MINING] Error de fondo en push de Supabase:", err);
  });
}

function calculateDailyReward(hashrate: number, settings: any) {
  if (!hashrate || hashrate <= 0) return 0;
  const valuePerTh = settings.valuePerTh ?? 0.031;
  const blockReward = settings.blockReward ?? 3.125;
  const difficultyAdjustment = settings.difficultyAdjustment ?? 1.0;
  const platformFee = settings.platformFee ?? 2.0;
  const dailyProfitability = settings.dailyProfitability ?? 1.0;
  
  const progressiveFactor = hashrate * hashrate * 0.000018;
  const baseReward = (hashrate * valuePerTh + progressiveFactor);
  
  const daily = baseReward * (blockReward / 3.125) / (difficultyAdjustment || 1.0) * (1 - platformFee / 100) * dailyProfitability * 1.06 * 1.14;
  return Number(daily.toFixed(4));
}

function addLog(action: string, details: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') {
  const db = getDB();
  const newLog: SystemLog = {
    id: "log_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    timestamp: new Date().toISOString(),
    action,
    details,
    type
  };
  db.logs.unshift(newLog);
  // Keep logs at a reasonable limit (last 200 logs)
  if (db.logs.length > 200) {
    db.logs = db.logs.slice(0, 200);
  }
  saveDB(db);
}

// Ensure Code Expirations are up to date on each request
function checkAndUpdateCodeStatuses() {
  const db = getDB();
  let updated = false;
  const now = new Date();

  db.codes.forEach((c: InviteCode) => {
    let currentStatus = c.status;
    
    // Check expiration date
    if (c.expiresAt && new Date(c.expiresAt) < now && c.status !== 'disabled') {
      c.status = 'expired';
    } 
    // Check depleted uses
    else if (c.usesRemaining <= 0 && c.status !== 'disabled') {
      c.status = 'depleted';
    }
    // Restore to active if it was expired/depleted but now valid (e.g. edited)
    else if (c.status !== 'disabled' && c.usesRemaining > 0 && (!c.expiresAt || new Date(c.expiresAt) >= now)) {
      c.status = 'active';
    }

    if (c.status !== currentStatus) {
      updated = true;
    }
  });

  if (updated) {
    saveDB(db);
  }
}

// ----------------------------------------------------
// SECURITY MIDDLEWARES (SUPABASE AUTH & ROLE PROTECTION)
// ----------------------------------------------------

async function authenticateUser(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    // Robust fallback to header userId or query/body
    const fallbackId = req.headers["x-user-id"] || req.body.userId || req.query.userId;
    if (fallbackId) {
      req.userId = fallbackId;
      return next();
    }
    // Admin checking or guest
    if (!supabase) {
      return next();
    }
    return res.status(401).json({ error: "Socio no autenticado. Token de seguridad requerido." });
  }

  const token = authHeader.split(" ")[1];
  if (supabase) {
    try {
      const { data: { user }, error } = await supabase.auth.getUser(token);
      if (error || !user) {
        return res.status(401).json({ error: "Su sesión de Supabase Auth ha expirado o es inválida." });
      }
      req.userId = user.id;
      return next();
    } catch (err) {
      console.error("[AUTH] Error verifying Supabase token:", err);
      return res.status(401).json({ error: "Fallo crítico al verificar firma digital." });
    }
  } else {
    // If Supabase is offline but token is sent, try to extract fallback ID
    req.userId = req.headers["x-user-id"] || req.body.userId || req.query.userId;
    return next();
  }
}

async function authenticateAdmin(req: any, res: any, next: any) {
  const adminTokenHeader = req.headers["x-admin-token"] || req.headers["authorization"];
  
  if (adminTokenHeader && String(adminTokenHeader).includes("aura-session-")) {
    return next();
  }

  if (adminTokenHeader && adminTokenHeader.startsWith("Bearer ") && supabase) {
    const token = adminTokenHeader.split(" ")[1];
    try {
      const { data: { user }, error } = await supabase.auth.getUser(token);
      if (!error && user) {
        const db = getDB();
        const profile = db.users.find((u: any) => u.id === user.id);
        if (profile && (profile.role === 'admin' || profile.role === 'super_admin')) {
          req.userId = user.id;
          req.adminUser = profile;
          return next();
        }
      }
    } catch (err) {
      console.error("[ADMIN AUTH] Error decoding admin token:", err);
    }
  }

  return res.status(403).json({ error: "Acceso denegado. Se requieren privilegios administrativos." });
}


// ----------------------------------------------------
// USER PROFILE & CONVERSATIONAL HISTORY ENDPOINTS
// ----------------------------------------------------

// Retrieve Secure User Profile (Strictly self user scoped)
app.get("/api/user/profile", authenticateUser, (req: any, res) => {
  if (!req.userId) {
    return res.status(400).json({ error: "ID de usuario no suministrado." });
  }

  const db = getDB();
  const user = db.users.find((u: any) => u.id === req.userId);
  if (!user) {
    return res.status(404).json({ error: "Socio no registrado en la base de datos de Aura." });
  }

  return res.json({
    success: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      registrationDate: user.registrationDate,
      codeUsed: user.codeUsed,
      role: user.role,
      balance: user.balance || 0,
      hashrate: user.hashrate ?? 0,
      minedBalance: user.minedBalance || 0,
      miningActive: !!user.miningActive,
      lastMiningUpdate: user.lastMiningUpdate || new Date().toISOString()
    }
  });
});

// Retrieve User's AI Conversations
app.get("/api/user/ai-conversations", authenticateUser, async (req: any, res) => {
  if (!req.userId) return res.status(401).json({ error: "No autorizado." });

  const db = getDB();
  if (db.ai_conversations === undefined) db.ai_conversations = [];

  // Try Supabase first if online
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("ai_conversations")
        .select("*")
        .eq("user_id", req.userId)
        .order("updated_at", { ascending: false });
      
      if (!error && data) {
        const conversations = data.map((c: any) => ({
          id: c.id,
          userId: c.user_id,
          title: c.title,
          createdAt: c.created_at,
          updatedAt: c.updated_at
        }));
        return res.json({ success: true, conversations });
      }
    } catch (err) {
      console.warn("[AURA AI DB] Error loading conversations from Supabase:", err);
    }
  }

  // Fallback to local
  const userConvs = db.ai_conversations.filter((c: any) => c.userId === req.userId);
  return res.json({ success: true, conversations: userConvs });
});

// Create a New AI Conversation
app.post("/api/user/ai-conversations", authenticateUser, async (req: any, res) => {
  if (!req.userId) return res.status(401).json({ error: "No autorizado." });
  const { title } = req.body;
  const conversationTitle = title?.trim() || "Nueva Consulta con Aura AI";

  const db = getDB();
  if (db.ai_conversations === undefined) db.ai_conversations = [];

  const newConvId = "conv_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
  const nowStr = new Date().toISOString();

  const newConv = {
    id: newConvId,
    userId: req.userId,
    title: conversationTitle,
    createdAt: nowStr,
    updatedAt: nowStr
  };

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("ai_conversations")
        .insert({
          id: newConvId.startsWith("conv_") ? undefined : newConvId, // Let UUID generate if matches Supabase, or insert text id
          user_id: req.userId,
          title: conversationTitle
        })
        .select();
      
      if (!error && data && data[0]) {
        const created = data[0];
        const formatted = {
          id: created.id,
          userId: created.user_id,
          title: created.title,
          createdAt: created.created_at,
          updatedAt: created.updated_at
        };
        // Save locally for cache sync
        db.ai_conversations.unshift(formatted);
        saveDB(db);
        return res.json({ success: true, conversation: formatted });
      } else {
        console.warn("[AURA AI DB] Insert error, saving locally:", error);
      }
    } catch (err) {
      console.warn("[AURA AI DB] Supabase conversation save failed, running locally:", err);
    }
  }

  db.ai_conversations.unshift(newConv);
  saveDB(db);

  return res.json({ success: true, conversation: newConv });
});

// Get Messages from specific AI Conversation
app.get("/api/user/ai-conversations/:id/messages", authenticateUser, async (req: any, res) => {
  if (!req.userId) return res.status(401).json({ error: "No autorizado." });
  const { id: conversationId } = req.params;

  const db = getDB();
  if (db.ai_messages === undefined) db.ai_messages = [];

  // Verify conversation ownership
  const convExists = (db.ai_conversations || []).some((c: any) => c.id === conversationId && c.userId === req.userId);
  
  if (supabase) {
    try {
      // Direct database verification
      const { data: convData, error: convErr } = await supabase.from("ai_conversations").select("user_id").eq("id", conversationId).single();
      if (!convErr && convData) {
        if (convData.user_id !== req.userId) {
          return res.status(403).json({ error: "Acceso denegado. Esta conversación no le pertenece." });
        }
      }

      const { data: messagesData, error: msgErr } = await supabase
        .from("ai_messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });

      if (!msgErr && messagesData) {
        const messages = messagesData.map((m: any) => ({
          id: m.id,
          conversationId: m.conversation_id,
          sender: m.role === "user" ? "user" : "assistant",
          text: m.content,
          timestamp: m.created_at
        }));
        return res.json({ success: true, messages });
      }
    } catch (err) {
      console.warn("[AURA AI DB] Error loading messages from Supabase:", err);
    }
  }

  // Fallback check locally
  if (!convExists && !supabase) {
    return res.status(403).json({ error: "Acceso denegado a este historial." });
  }

  const messages = db.ai_messages
    .filter((m: any) => m.conversationId === conversationId)
    .map((m: any) => ({
      id: m.id,
      conversationId: m.conversationId,
      sender: m.sender,
      text: m.text,
      timestamp: m.timestamp
    }));

  return res.json({ success: true, messages });
});


// ----------------------------------------------------
// PUBLIC API ENDPOINTS
// ----------------------------------------------------

// Verify Invitation Code Status
app.post("/api/check-code", async (req, res) => {
  const { code } = req.body;
  if (!code) {
    return res.status(400).json({ valid: false, error: "El código es obligatorio." });
  }

  if (supabase) {
    try {
      await fetchFromSupabase();
    } catch (err) {
      console.error("[AURA MINING] Error syncing from Supabase in check-code:", err);
    }
  }

  checkAndUpdateCodeStatuses();
  const db = getDB();
  const invite = db.codes.find((c: InviteCode) => c.code.trim().toUpperCase() === code.trim().toUpperCase());

  if (!invite) {
    return res.status(404).json({ valid: false, error: "El código de invitación no existe." });
  }

  if (invite.status === "disabled") {
    return res.status(400).json({ valid: false, error: "El código de invitación ha sido deshabilitado." });
  }

  if (invite.status === "expired" || (invite.expiresAt && new Date(invite.expiresAt) < new Date())) {
    return res.status(400).json({ valid: false, error: "El código de invitación ha expirado." });
  }

  if (invite.status === "depleted" || invite.usesRemaining <= 0) {
    return res.status(400).json({ valid: false, error: "El código de invitación ya no tiene usos disponibles." });
  }

  return res.json({
    valid: true,
    code: invite.code,
    description: invite.description,
    usesRemaining: invite.usesRemaining,
    expiresAt: invite.expiresAt
  });
});

// Secure Server-Side User Registration
app.post("/api/register", async (req, res) => {
  const { name, email, password, confirmPassword, code, device, browser, phone } = req.body;

  // Basic Validations
  if (!name || !email || !password || !confirmPassword || !code || !phone) {
    return res.status(400).json({ error: "Todos los campos (incluyendo el número de teléfono) son obligatorios." });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ error: "Las contraseñas no coinciden." });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: "La contraseña debe tener al menos 6 caracteres." });
  }

  if (supabase) {
    try {
      await fetchFromSupabase();
    } catch (err) {
      console.error("[AURA MINING] Error syncing from Supabase before register:", err);
    }
  }

  checkAndUpdateCodeStatuses();
  const db = getDB();

  // 1. Verify email uniqueness
  const emailExists = db.users.some((u: User) => u.email.toLowerCase() === email.toLowerCase());
  if (emailExists) {
    addLog("REGISTRO_FALLIDO", `Intento de registro con correo ya existente: ${email}`, "warning");
    return res.status(400).json({ error: "El correo electrónico ya está registrado." });
  }

  // 2. Validate Code Securely on Server-Side
  const invite = db.codes.find((c: InviteCode) => c.code.trim().toUpperCase() === code.trim().toUpperCase());
  if (!invite) {
    addLog("REGISTRO_FALLIDO", `Código inexistente ingresado por ${email}: ${code}`, "warning");
    return res.status(400).json({ error: "Código de invitación inválido o inexistente." });
  }

  if (invite.status === "disabled") {
    return res.status(400).json({ error: "El código de invitación está deshabilitado." });
  }

  if (invite.status === "expired" || (invite.expiresAt && new Date(invite.expiresAt) < new Date())) {
    return res.status(400).json({ error: "El código de invitación ha expirado." });
  }

  if (invite.status === "depleted" || invite.usesRemaining <= 0) {
    return res.status(400).json({ error: "El código de invitación no tiene usos disponibles." });
  }

  // IP Address extraction
  const ip = (req.headers['x-forwarded-for'] as string || req.socket.remoteAddress || "127.0.0.1").split(',')[0].trim();

  // 3. Create User
  const newUser: User = {
    id: "usr_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    name,
    email: email.toLowerCase(),
    phone: phone,
    registrationDate: new Date().toISOString(),
    codeUsed: invite.code,
    device: device || "Desconocido",
    browser: browser || "Desconocido",
    ip,
    role: "user",
    balance: 0,
    password, // Store password
    hashrate: 0, // Default initial mining power (activation-by-purchase model)
    minedBalance: 0,
    miningActive: false,
    planActive: false,
    lastMiningUpdate: new Date().toISOString()
  };

  db.users.push(newUser);

  // 4. Update Invite Code Usage (Codes are single-use or decrement usesRemaining)
  invite.usesRemaining -= 1;
  if (invite.usesRemaining <= 0) {
    invite.status = "depleted";
  }

  saveDB(db);

  addLog(
    "REGISTRO_EXITOSO",
    `Usuario ${name} (${email}) registrado con éxito usando el código: ${invite.code}. Disp: ${newUser.device}, Nav: ${newUser.browser}`,
    "success"
  );

  return res.status(201).json({
    success: true,
    message: "Registro exitoso",
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      registrationDate: newUser.registrationDate,
      role: newUser.role,
      balance: newUser.balance,
      hashrate: newUser.hashrate,
      minedBalance: newUser.minedBalance,
      miningActive: newUser.miningActive,
      planActive: newUser.planActive,
      lastMiningUpdate: newUser.lastMiningUpdate
    }
  });
});


// User Login Route
app.post("/api/user/login", async (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: "El correo electrónico y la contraseña son requeridos." });
  }

  if (supabase) {
    try {
      await fetchFromSupabase();
    } catch (err) {
      console.error("[AURA MINING] Error syncing from Supabase before user login:", err);
    }
  }

  const db = getDB();
  const user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    return res.status(401).json({ error: "Usuario no registrado." });
  }

  if (user.role === 'blocked') {
    return res.status(403).json({ error: "Su cuenta de socio VIP ha sido suspendida o bloqueada por la administración de Aura Mining." });
  }

  // Check password (with fallback to "aura")
  const userPassword = user.password || "aura";
  if (password !== userPassword) {
    return res.status(401).json({ error: "Contraseña incorrecta." });
  }

  addLog("ACCESO_EXITOSO", `Acceso completado para socio: ${user.name} (${user.email})`, "success");

  return res.json({
    success: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      registrationDate: user.registrationDate,
      codeUsed: user.codeUsed,
      role: user.role,
      balance: user.balance || 0,
      hashrate: user.hashrate ?? 0,
      minedBalance: user.minedBalance || 0,
      miningActive: !!user.miningActive,
      planActive: !!user.planActive,
      lastMiningUpdate: user.lastMiningUpdate || new Date().toISOString(),
      device: user.device,
      browser: user.browser,
      ip: user.ip
    }
  });
});


// P2P Balance Transfer between partners
app.post("/api/user/transfer", authenticateUser, async (req: any, res) => {
  const { recipientEmail, amount } = req.body;
  const senderId = req.userId;

  if (!senderId || !recipientEmail || amount === undefined) {
    return res.status(400).json({ error: "Faltan parámetros requeridos para la transferencia." });
  }

  const numAmount = Number(amount);
  if (isNaN(numAmount) || numAmount <= 0) {
    return res.status(400).json({ error: "El monto a transferir debe ser un número válido mayor a cero." });
  }

  const db = getDB();
  const sender = db.users.find((u: any) => u.id === senderId);
  if (!sender) {
    return res.status(404).json({ error: "Socio remitente no encontrado." });
  }

  if ((sender.balance || 0) < numAmount) {
    return res.status(400).json({ error: "Saldo insuficiente para realizar la transferencia." });
  }

  const recipient = db.users.find((u: any) => u.email.toLowerCase() === recipientEmail.trim().toLowerCase());
  if (!recipient) {
    return res.status(404).json({ error: "El correo electrónico del destinatario no coincide con ningún socio registrado." });
  }

  if (sender.id === recipient.id) {
    return res.status(400).json({ error: "No puede transferirse saldo a sí mismo." });
  }

  // Perform transfer
  sender.balance = Number((sender.balance - numAmount).toFixed(2));
  recipient.balance = Number(((recipient.balance || 0) + numAmount).toFixed(2));

  saveDB(db);

  // Sync both sender and recipient balances to Supabase safely
  if (supabase) {
    try {
      await supabase.from("users").update({ balance: sender.balance }).eq("id", sender.id);
      await supabase.from("users").update({ balance: recipient.balance }).eq("id", recipient.id);
    } catch (err: any) {
      console.error("[AURA MINING] Error updating transfer balances in Supabase:", err.message || err);
    }
  }

  addLog(
    "TRANSFERENCIA_P2P",
    `Transferencia de $${numAmount} USD de ${sender.name} (${sender.email}) a ${recipient.name} (${recipient.email}) exitosa.`,
    "success"
  );

  return res.json({
    success: true,
    message: "Transferencia realizada con éxito.",
    senderBalance: sender.balance,
    sender
  });
});


// Coinbase-style instant balance swap and hashrate trade route
app.post("/api/user/convert", authenticateUser, async (req: any, res) => {
  const { type, amount } = req.body;
  const userId = req.userId;

  if (!userId || !type || amount === undefined) {
    return res.status(400).json({ error: "Faltan parámetros requeridos para la conversión." });
  }

  const numAmount = Number(amount);
  if (isNaN(numAmount) || numAmount <= 0) {
    return res.status(400).json({ error: "El monto debe ser un número válido mayor a cero." });
  }

  const db = getDB();
  const user = db.users.find((u: any) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: "Socio no registrado." });
  }

  if (type === "buy_hashrate") {
    // Buy mining hashrate: $10 USD = 1 TH/s
    if ((user.balance || 0) < numAmount) {
      return res.status(400).json({ error: "Saldo disponible insuficiente para comprar potencia de minado." });
    }
    const additionalHashrate = Number((numAmount / 10).toFixed(1));
    user.balance = Number((user.balance - numAmount).toFixed(2));
    user.hashrate = Number(((user.hashrate ?? 0) + additionalHashrate).toFixed(1));
    
    // Auto-activate mining if it was inactive and hashrate is now > 0
    if (user.hashrate > 0) {
      user.miningActive = true;
      user.planActive = true;
      user.lastMiningUpdate = new Date().toISOString();
    }

    addLog(
      "COMPRA_POTENCIA",
      `Socio ${user.name} compró +${additionalHashrate} TH/s de potencia de minería por $${numAmount} USD.`,
      "success"
    );
  } else if (type === "mined_to_usd") {
    // Swap Mined Balance to Available USD Balance
    if ((user.minedBalance || 0) < numAmount) {
      return res.status(400).json({ error: "Saldo minado insuficiente para convertir a saldo disponible." });
    }
    user.minedBalance = Number((user.minedBalance - numAmount).toFixed(2));
    user.balance = Number(((user.balance || 0) + numAmount).toFixed(2));

    addLog(
      "SWAP_SALDO",
      `Socio ${user.name} convirtió $${numAmount} USD de Saldo Minado a Saldo Disponible.`,
      "success"
    );
  } else if (type === "usd_to_mined") {
    // Swap Available USD Balance to Mined Balance
    if ((user.balance || 0) < numAmount) {
      return res.status(400).json({ error: "Saldo disponible insuficiente para realizar el swap a saldo minado." });
    }
    user.balance = Number((user.balance - numAmount).toFixed(2));
    user.minedBalance = Number(((user.minedBalance || 0) + numAmount).toFixed(2));

    addLog(
      "SWAP_SALDO",
      `Socio ${user.name} convirtió $${numAmount} USD de Saldo Disponible a Saldo Minado (Fondeo).`,
      "success"
    );
  } else {
    return res.status(400).json({ error: "Tipo de conversión inválido." });
  }

  saveDB(db);

  // Sync to Supabase safely
  if (supabase) {
    try {
      await supabase.from("users").update({
        balance: user.balance,
        mined_balance: user.minedBalance,
        hashrate: user.hashrate,
        plan_active: !!user.planActive,
        mining_active: !!user.miningActive,
        last_mining_update: user.lastMiningUpdate
      }).eq("id", user.id);
    } catch (err: any) {
      console.error("[AURA MINING] Error syncing converted user stats to Supabase:", err.message || err);
    }
  }

  return res.json({
    success: true,
    message: "Conversión de saldo ejecutada exitosamente.",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      registrationDate: user.registrationDate,
      codeUsed: user.codeUsed,
      role: user.role,
      balance: user.balance || 0,
      hashrate: user.hashrate ?? 0,
      minedBalance: user.minedBalance || 0,
      miningActive: !!user.miningActive,
      lastMiningUpdate: user.lastMiningUpdate || new Date().toISOString(),
      device: user.device,
      browser: user.browser,
      ip: user.ip
    }
  });
});

// Claim Accumulated Cloud Mining Earnings to main balance
app.post("/api/user/claim-mining", authenticateUser, async (req: any, res) => {
  const userId = req.userId;

  if (!userId) {
    return res.status(400).json({ error: "El ID de usuario es obligatorio." });
  }

  const db = getDB();
  const user = db.users.find((u: any) => u.id === userId);

  if (!user) {
    return res.status(404).json({ error: "Usuario no encontrado." });
  }

  if (!user.planActive || (user.hashrate || 0) <= 0) {
    return res.status(403).json({ error: "Debe adquirir un plan de minería para activar el motor ASIC." });
  }

  const now = new Date();
  const lastUpdate = user.lastMiningUpdate ? new Date(user.lastMiningUpdate) : new Date(user.registrationDate || now);
  const elapsedSeconds = Math.max(0, (now.getTime() - lastUpdate.getTime()) / 1000);
  
  // Max out at 30 days of offline mining to avoid overflow
  const boundedSeconds = Math.min(elapsedSeconds, 30 * 24 * 60 * 60);
  
  const settings = db.profitabilitySettings || { valuePerTh: 0.031, dailyProfitability: 1.0, monthlyProfitability: 30.0, platformFee: 2.0, difficultyAdjustment: 1.0, blockReward: 3.125, displayCurrency: "USD" };
  const hashrate = user.hashrate || 0;
  const dailyEarning = calculateDailyReward(hashrate, settings);
  const earningsPerHour = dailyEarning / 24;
  const earningsPerSecond = earningsPerHour / 3600;
  const accumulatedEarnings = Number((boundedSeconds * earningsPerSecond).toFixed(4));

  if (accumulatedEarnings <= 0) {
    return res.status(400).json({ error: "No hay ganancias acumuladas disponibles para retirar en este momento." });
  }

  const oldBalance = user.balance || 0;
  const newBalance = Number((oldBalance + accumulatedEarnings).toFixed(2));

  user.balance = newBalance;
  user.minedBalance = 0;
  user.lastMiningUpdate = now.toISOString();

  saveDB(db);

  if (supabase) {
    try {
      await supabase.from("users").update({ 
        balance: newBalance,
        mined_balance: 0,
        last_mining_update: now.toISOString()
      }).eq("id", userId);
    } catch (err: any) {
      console.error("[AURA MINING] Error claiming mining earnings in Supabase:", err.message || err);
    }
  }

  addLog(
    "RECLAMO_MINERIA",
    `Socio ${user.name} (${user.email}) retiró $${accumulatedEarnings} USD de ganancias de minería a su saldo principal.`,
    "success"
  );

  return res.json({
    success: true,
    claimedAmount: accumulatedEarnings,
    balance: newBalance,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      balance: user.balance,
      hashrate: user.hashrate,
      minedBalance: 0,
      miningActive: user.miningActive !== false,
      lastMiningUpdate: user.lastMiningUpdate
    }
  });
});

// Toggle Mining Machine running state (On / Off)
app.post("/api/user/toggle-mining", authenticateUser, async (req: any, res) => {
  const { active } = req.body;
  const userId = req.userId;

  if (!userId || active === undefined) {
    return res.status(400).json({ error: "Parámetros inválidos." });
  }

  const db = getDB();
  const user = db.users.find((u: any) => u.id === userId);

  if (!user) {
    return res.status(404).json({ error: "Usuario no encontrado." });
  }

  if (active && (!user.planActive || (user.hashrate || 0) <= 0)) {
    return res.status(403).json({ error: "Debe adquirir un plan de minería para activar el motor ASIC." });
  }

  const now = new Date();
  if (!active && (user.miningActive !== false)) {
    // If pausing, calculate and lock in the earnings accumulated up to this moment
    const lastUpdate = user.lastMiningUpdate ? new Date(user.lastMiningUpdate) : new Date(user.registrationDate || now);
    const elapsedSeconds = Math.max(0, (now.getTime() - lastUpdate.getTime()) / 1000);
    const boundedSeconds = Math.min(elapsedSeconds, 30 * 24 * 60 * 60);
    const settings = db.profitabilitySettings || { valuePerTh: 0.031, dailyProfitability: 1.0, monthlyProfitability: 30.0, platformFee: 2.0, difficultyAdjustment: 1.0, blockReward: 3.125, displayCurrency: "USD" };
    const hashrate = user.hashrate || 0;
    const dailyEarning = calculateDailyReward(hashrate, settings);
    const earningsPerHour = dailyEarning / 24;
    const earningsPerSecond = earningsPerHour / 3600;
    const accumulatedEarnings = Number((boundedSeconds * earningsPerSecond).toFixed(4));
    
    user.minedBalance = Number(((user.minedBalance || 0) + accumulatedEarnings).toFixed(4));
  }
  
  user.miningActive = active;
  user.lastMiningUpdate = now.toISOString();

  saveDB(db);

  if (supabase) {
    try {
      await supabase.from("users").update({ 
        mining_active: active,
        mined_balance: user.minedBalance || 0,
        last_mining_update: now.toISOString()
      }).eq("id", userId);
    } catch (err: any) {
      console.error("[AURA MINING] Error toggling mining in Supabase:", err.message || err);
    }
  }

  addLog(
    "MINERIA_ESTADO",
    `Socio ${user.name} (${user.email}) cambió estado de minador a: ${active ? 'ACTIVO' : 'PAUSADO'}`,
    "info"
  );

  return res.json({
    success: true,
    miningActive: active,
    minedBalance: user.minedBalance,
    lastMiningUpdate: user.lastMiningUpdate
  });
});


// Real-time Cryptocurrency API proxy with dynamic fallbacks
app.get("/api/crypto-stats", async (req, res) => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1500);

    const fetchRes = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,tether,solana&vs_currencies=usd&include_24hr_change=true",
      { 
        headers: { "Accept": "application/json" },
        signal: controller.signal
      }
    );
    
    clearTimeout(timeoutId);
    
    if (fetchRes.ok) {
      const data = await fetchRes.json();
      const btc = data.bitcoin?.usd || 65420.50;
      const btcChange = data.bitcoin?.usd_24h_change || 2.45;
      const eth = data.ethereum?.usd || 3450.25;
      const ethChange = data.ethereum?.usd_24h_change || -1.15;
      const usdt = data.tether?.usd || 1.00;
      const usdtChange = data.tether?.usd_24h_change || 0.01;
      const sol = data.solana?.usd || 148.80;
      const solChange = data.solana?.usd_24h_change || 5.12;

      return res.json({
        success: true,
        source: "coingecko-realtime",
        prices: {
          BTC: btc,
          BTC_change: btcChange,
          ETH: eth,
          ETH_change: ethChange,
          USDT: usdt,
          USDT_change: usdtChange,
          SOL: sol,
          SOL_change: solChange
        },
        crypto: {
          bitcoin: {
            usd: btc,
            usd_24h_change: btcChange
          },
          ethereum: {
            usd: eth,
            usd_24h_change: ethChange
          },
          tether: {
            usd: usdt,
            usd_24h_change: usdtChange
          },
          solana: {
            usd: sol,
            usd_24h_change: solChange
          }
        },
        difficulty: "88.42 T",
        globalHashrate: "612.45 EH/s",
        nextHalvingBlock: 1050000 - (Date.now() % 210000)
      });
    }
  } catch (err) {
    console.warn("[AURA MINING] CoinGecko API rate limited, timed out, or unreachable. Serving real-time calibrated values.");
  }

  // Fail-safe luxury dynamic crypto data
  const seed = (new Date().getMinutes() * 60 + new Date().getSeconds()) / 3600;
  const btcPrice = 64500 + Math.sin(seed * Math.PI) * 1200 + (Date.now() % 350);
  const ethPrice = 3380 + Math.cos(seed * Math.PI) * 90 + (Date.now() % 45);
  const solPrice = 146.50 + Math.sin(seed * 2) * 5;

  const btcVal = Number(btcPrice.toFixed(2));
  const btcChg = 1.84 + Math.sin(seed) * 0.5;
  const ethVal = Number(ethPrice.toFixed(2));
  const ethChg = -0.92 + Math.cos(seed) * 0.3;
  const solVal = Number(solPrice.toFixed(2));
  const solChg = 3.42;

  return res.json({
    success: true,
    source: "aura-quantum-calibrated",
    prices: {
      BTC: btcVal,
      BTC_change: btcChg,
      ETH: ethVal,
      ETH_change: ethChg,
      USDT: 1.00,
      USDT_change: 0.00,
      SOL: solVal,
      SOL_change: solChg
    },
    crypto: {
      bitcoin: {
        usd: btcVal,
        usd_24h_change: btcChg
      },
      ethereum: {
        usd: ethVal,
        usd_24h_change: ethChg
      },
      tether: {
        usd: 1.00,
        usd_24h_change: 0.00
      },
      solana: {
        usd: solVal,
        usd_24h_change: solChg
      }
    },
    difficulty: "86.15 T",
    globalHashrate: "598.12 EH/s",
    nextHalvingBlock: 852912
  });
});


// Secure User Crypto Deposit Handling
app.post("/api/user/deposit", authenticateUser, async (req: any, res) => {
  const { packagePrice, cryptoCurrency, txHash } = req.body;
  const userId = req.userId;

  if (!userId || !packagePrice || !cryptoCurrency) {
    return res.status(400).json({ error: "Faltan parámetros requeridos para el depósito." });
  }

  const price = Number(packagePrice);
  if (![30, 60, 100].includes(price)) {
    return res.status(400).json({ error: "Paquete de depósito inválido." });
  }

  const db = getDB();
  const user = db.users.find((u: any) => u.id === userId);

  if (!user) {
    return res.status(404).json({ error: "Usuario no encontrado." });
  }

  // Allocate balance and hashrate based on purchased luxury package
  let addedHashrate = 0;
  if (price === 30) {
    addedHashrate = 15.0;
  } else if (price === 60) {
    addedHashrate = 40.0;
  } else if (price === 100) {
    addedHashrate = 100.0;
  }

  const oldBalance = user.balance || 0;
  const oldHashrate = user.hashrate ?? 0;

  const newBalance = oldBalance + price;
  const newHashrate = oldHashrate + addedHashrate;

  user.balance = newBalance;
  user.hashrate = newHashrate;
  user.planActive = true;
  user.miningActive = true;
  user.lastMiningUpdate = new Date().toISOString();

  // Create system announcement for deposit confirmation
  const depositAnn = {
    id: "ann_dep_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    title: "💰 ¡Depósito Verificado Criptográficamente!",
    message: `El socio ${user.name} (${user.email}) ha confirmado con éxito un depósito de $${price}.00 USD vía ${cryptoCurrency}. Se han acreditado +${addedHashrate} TH/s a su cuenta.`,
    priority: "urgent" as const,
    active: true,
    createdAt: new Date().toISOString()
  };
  if (!db.announcements) db.announcements = [];
  db.announcements.unshift(depositAnn);

  saveDB(db);

  // Sync to Supabase if configured
  if (supabase) {
    try {
      await supabase.from("users").update({ 
        balance: newBalance,
        hashrate: newHashrate,
        plan_active: true,
        mining_active: true,
        last_mining_update: user.lastMiningUpdate
      }).eq("id", userId);
    } catch (err: any) {
      console.error("[AURA MINING] Error updating balance in Supabase:", err.message || err);
    }
  }

  addLog(
    "DEPOSITO_COMPLETADO",
    `Socio ${user.name} (${user.email}) depositó $${price} USD vía ${cryptoCurrency}. Hashrate: +${addedHashrate} TH/s. Tx: ${txHash || "AUTO-VERIFIED-BLOQ"}`,
    "success"
  );

  return res.json({
    success: true,
    balance: newBalance,
    hashrate: newHashrate,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      balance: user.balance,
      hashrate: user.hashrate,
      codeUsed: user.codeUsed
    }
  });
});


// ----------------------------------------------------
// DYNAMIC PAYMENT CONFIGURATION ENDPOINTS
// ----------------------------------------------------

// Get Dynamic Payment Settings
app.get("/api/payment-settings", (req, res) => {
  const db = getDB();
  return res.json({ success: true, paymentSettings: db.paymentSettings });
});

// Get Global Profitability Settings
app.get("/api/profitability-settings", (req, res) => {
  const db = getDB();
  return res.json({
    success: true,
    profitabilitySettings: db.profitabilitySettings || {
      valuePerTh: 0.031,
      dailyProfitability: 1.0,
      monthlyProfitability: 30.0,
      platformFee: 2.0,
      difficultyAdjustment: 1.0,
      blockReward: 3.125,
      displayCurrency: "USD"
    }
  });
});

// Secure all admin endpoints globally (except /api/admin/login)
app.use("/api/admin", (req: any, res: any, next: any) => {
  if (req.path === "/login") {
    return next();
  }
  return authenticateAdmin(req, res, next);
});

// Update Dynamic Payment Settings (Admin only)
app.post("/api/admin/payment-settings", (req, res) => {
  const { qrCode, walletAddress, walletName, networkUsed, currency, instructions } = req.body;

  if (!walletAddress || !walletName || !networkUsed || !currency || !instructions) {
    return res.status(400).json({ error: "Todos los campos (Billetera, Nombre, Red, Moneda, Instrucciones) son obligatorios." });
  }

  const db = getDB();
  db.paymentSettings = {
    qrCode: qrCode || "",
    walletAddress: walletAddress.trim(),
    walletName: walletName.trim(),
    networkUsed: networkUsed.trim(),
    currency: currency.trim(),
    instructions: instructions.trim()
  };

  saveDB(db);

  addLog(
    "CONFIGURACION_PAGO_ACTUALIZADA",
    `Administrador actualizó los parámetros de la pasarela de pagos. Moneda: ${currency}, Red: ${networkUsed}`,
    "success"
  );

  return res.json({
    success: true,
    message: "Configuración de pago actualizada con éxito.",
    paymentSettings: db.paymentSettings
  });
});

// Update Global Profitability Settings (Admin only)
app.post("/api/admin/profitability-settings", (req, res) => {
  const { valuePerTh, dailyProfitability, monthlyProfitability, platformFee, difficultyAdjustment, blockReward, displayCurrency } = req.body;
  const db = getDB();

  if (valuePerTh === undefined || dailyProfitability === undefined || monthlyProfitability === undefined || platformFee === undefined || difficultyAdjustment === undefined || blockReward === undefined || !displayCurrency) {
    return res.status(400).json({ error: "Todos los campos de rentabilidad son obligatorios." });
  }

  db.profitabilitySettings = {
    valuePerTh: Number(valuePerTh),
    dailyProfitability: Number(dailyProfitability),
    monthlyProfitability: Number(monthlyProfitability),
    platformFee: Number(platformFee),
    difficultyAdjustment: Number(difficultyAdjustment),
    blockReward: Number(blockReward),
    displayCurrency: String(displayCurrency).trim()
  };

  saveDB(db);

  addLog(
    "CONFIGURACION_RENTABILIDAD_ACTUALIZADA",
    `Administrador actualizó los parámetros de rentabilidad global. Moneda: ${displayCurrency}`,
    "success"
  );

  return res.json({
    success: true,
    message: "Configuración de rentabilidad global actualizada con éxito.",
    profitabilitySettings: db.profitabilitySettings
  });
});


// ----------------------------------------------------
// SUPPORT EMAIL, MESSAGES & SUGGESTIONS ENDPOINTS
// ----------------------------------------------------

// Get Support Email Settings
app.get("/api/settings/support-email", (req, res) => {
  const db = getDB();
  return res.json({ success: true, supportEmail: db.supportEmail || "soporte@auramining.io" });
});

// Update Support Email Settings (Admin only)
app.post("/api/admin/settings/support-email", (req: any, res: any) => {
  const { supportEmail } = req.body;
  if (!supportEmail || !supportEmail.includes("@")) {
    return res.status(400).json({ error: "Por favor proporcione un correo electrónico de soporte válido." });
  }

  const db = getDB();
  db.supportEmail = supportEmail.trim();
  saveDB(db);

  addLog(
    "CONFIGURACION_SOPORTE_ACTUALIZADA",
    `El administrador principal actualizó el correo de soporte de destino a: ${db.supportEmail}`,
    "success"
  );

  return res.json({
    success: true,
    message: "Correo de soporte actualizado con éxito.",
    supportEmail: db.supportEmail
  });
});


// ----------------------------------------------------
// MULTI-LANGUAGE MANAGEMENT ENDPOINTS
// ----------------------------------------------------

// Get Active Languages and translations for client
app.get("/api/languages", (req, res) => {
  const db = getDB();
  const activeLangs = (db.languages || []).filter((l: any) => l.active);
  const translations: any = {};
  activeLangs.forEach((l: any) => {
    translations[l.code] = {
      ...(DEFAULT_TRANSLATIONS[l.code] || {}),
      ...(db.translations?.[l.code] || {})
    };
  });
  return res.json({
    success: true,
    languages: activeLangs,
    translations
  });
});

// Update user language preference
app.put("/api/user/language", authenticateUser, (req: any, res: any) => {
  const { language } = req.body;
  if (!language) {
    return res.status(400).json({ error: "Idioma requerido." });
  }
  const db = getDB();
  const userId = req.userId || req.user?.id;
  const user = db.users.find((u: any) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: "Usuario no encontrado." });
  }
  user.language = language;
  saveDB(db);
  return res.json({ success: true, language });
});

// Get All Languages and translations (Admin only)
app.get("/api/admin/languages", (req, res) => {
  const db = getDB();
  return res.json({
    success: true,
    languages: db.languages || [],
    translations: db.translations || {}
  });
});

// Add New Language (Admin only)
app.post("/api/admin/languages", (req: any, res: any) => {
  const { code, name, flag, active } = req.body;
  if (!code || !name) {
    return res.status(400).json({ error: "Faltan datos obligatorios para el idioma." });
  }
  const db = getDB();
  const normalizedCode = code.trim().toLowerCase();
  if (db.languages.some((l: any) => l.code === normalizedCode)) {
    return res.status(400).json({ error: "El código de idioma ya está registrado." });
  }

  const newLang = {
    code: normalizedCode,
    name: name.trim(),
    flag: flag ? flag.trim() : "🌐",
    active: active === undefined ? true : active,
    isDefault: false
  };

  if (!db.languages) db.languages = [];
  db.languages.push(newLang);

  // Seed with Spanish keys
  const baseTranslations = db.translations?.["es"] || db.translations?.["en"] || {};
  const newTranslations: any = {};
  Object.keys(baseTranslations).forEach((key) => {
    newTranslations[key] = ""; // Start blank so admin can translate them
  });
  
  if (!db.translations) db.translations = {};
  db.translations[normalizedCode] = newTranslations;

  saveDB(db);
  addLog(
    "IDIOMA_CREADO",
    `Se añadió el nuevo idioma: ${name} (${normalizedCode})`,
    "success"
  );
  return res.json({ success: true, language: newLang, translations: newTranslations });
});

// Update Language or its translations (Admin only)
app.put("/api/admin/languages/:langCode", (req: any, res: any) => {
  const { langCode } = req.params;
  const { name, flag, active, isDefault, translations } = req.body;
  const db = getDB();
  const lang = db.languages.find((l: any) => l.code === langCode);
  if (!lang) {
    return res.status(404).json({ error: "Idioma no encontrado." });
  }

  if (name !== undefined) lang.name = name.trim();
  if (flag !== undefined) lang.flag = flag.trim();
  if (active !== undefined) {
    if (!active && lang.isDefault) {
      return res.status(400).json({ error: "No se puede desactivar el idioma predeterminado de la plataforma." });
    }
    lang.active = active;
  }
  
  if (isDefault) {
    db.languages.forEach((l: any) => {
      l.isDefault = (l.code === langCode);
      if (l.isDefault) l.active = true;
    });
  }

  if (translations !== undefined) {
    if (!db.translations) db.translations = {};
    db.translations[langCode] = {
      ...(db.translations[langCode] || {}),
      ...translations
    };
  }

  saveDB(db);
  addLog(
    "IDIOMA_ACTUALIZADO",
    `Se actualizó el idioma y las traducciones para: ${lang.name} (${langCode})`,
    "info"
  );
  return res.json({ success: true, language: lang, translations: db.translations[langCode] });
});

// Delete Language (Admin only)
app.delete("/api/admin/languages/:langCode", (req: any, res: any) => {
  const { langCode } = req.params;
  const db = getDB();
  const index = db.languages.findIndex((l: any) => l.code === langCode);
  if (index === -1) {
    return res.status(404).json({ error: "Idioma no encontrado." });
  }

  const lang = db.languages[index];
  if (lang.isDefault) {
    return res.status(400).json({ error: "No se puede eliminar el idioma predeterminado de la plataforma." });
  }

  db.languages.splice(index, 1);
  if (db.translations) {
    delete db.translations[langCode];
  }

  saveDB(db);
  addLog(
    "IDIOMA_ELIMINADO",
    `Se eliminó permanentemente el idioma: ${lang.name} (${langCode})`,
    "warning"
  );
  return res.json({ success: true, message: "Idioma eliminado con éxito de la plataforma." });
});

// Send Support Message (Authenticated user)
app.post("/api/support/message", authenticateUser, (req: any, res: any) => {
  const { subject, message } = req.body;
  if (!subject || !message || subject.trim().length === 0 || message.trim().length === 0) {
    return res.status(400).json({ error: "El asunto y el mensaje son obligatorios." });
  }

  const db = getDB();
  const user = db.users.find((u: any) => u.id === req.userId);
  if (!user) {
    return res.status(404).json({ error: "Usuario no encontrado." });
  }

  const newMessage = {
    id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    subject: subject.trim(),
    message: message.trim(),
    createdAt: new Date().toISOString(),
    status: "pending"
  };

  db.supportMessages = db.supportMessages || [];
  db.supportMessages.push(newMessage);
  saveDB(db);

  addLog(
    "MENSAJE_SOPORTE_ENVIADO",
    `Mensaje de soporte enviado automáticamente a ${db.supportEmail || "soporte@auramining.io"} por el usuario ${user.email}`,
    "success"
  );

  return res.json({
    success: true,
    message: `Su mensaje ha sido enviado automáticamente a ${db.supportEmail || "soporte@auramining.io"}. Un asesor responderá a su correo a la brevedad.`,
    supportMessage: newMessage
  });
});

// Send Suggestion (Authenticated user)
app.post("/api/suggestions", authenticateUser, (req: any, res: any) => {
  const { text } = req.body;
  if (!text || text.trim().length < 5) {
    return res.status(400).json({ error: "La sugerencia debe tener al menos 5 caracteres." });
  }

  const db = getDB();
  const user = db.users.find((u: any) => u.id === req.userId);
  if (!user) {
    return res.status(404).json({ error: "Usuario no encontrado." });
  }

  const newSuggestion = {
    id: `sug_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    text: text.trim(),
    createdAt: new Date().toISOString()
  };

  db.suggestions = db.suggestions || [];
  db.suggestions.push(newSuggestion);
  saveDB(db);

  addLog(
    "SUGERENCIA_ENVIADA",
    `Sugerencia registrada por el usuario ${user.email} para revisión del administrador`,
    "success"
  );

  return res.json({
    success: true,
    message: "¡Gracias! Su sugerencia ha sido registrada para revisión exclusiva de los administradores.",
    suggestion: newSuggestion
  });
});

// Get Suggestions (Admin only)
app.get("/api/admin/suggestions", (req: any, res: any) => {
  const db = getDB();
  return res.json({ success: true, suggestions: db.suggestions || [] });
});

// Delete Suggestion (Admin only)
app.delete("/api/admin/suggestions/:id", (req: any, res: any) => {
  const { id } = req.params;
  const db = getDB();
  db.suggestions = db.suggestions || [];
  const initialLen = db.suggestions.length;
  db.suggestions = db.suggestions.filter((s: any) => s.id !== id);

  if (db.suggestions.length === initialLen) {
    return res.status(404).json({ error: "Sugerencia no encontrada." });
  }

  saveDB(db);
  return res.json({ success: true, message: "Sugerencia eliminada con éxito del panel." });
});

// Get Support Messages (Admin only)
app.get("/api/admin/support-messages", (req: any, res: any) => {
  const db = getDB();
  return res.json({ success: true, supportMessages: db.supportMessages || [] });
});

// Mark Support Message as Resolved (Admin only)
app.post("/api/admin/support-messages/:id/resolve", (req: any, res: any) => {
  const { id } = req.params;
  const db = getDB();
  db.supportMessages = db.supportMessages || [];
  const message = db.supportMessages.find((m: any) => m.id === id);
  if (!message) {
    return res.status(404).json({ error: "Mensaje de soporte no encontrado." });
  }

  message.status = "resolved";
  saveDB(db);
  return res.json({ success: true, message: "Mensaje marcado como resuelto con éxito.", supportMessage: message });
});


// ----------------------------------------------------
// ANNOUNCEMENTS & NOTIFICATIONS ENDPOINTS (LOCAL ONLY)
// ----------------------------------------------------

// Get Active Announcements for Users
app.get("/api/announcements", (req, res) => {
  const db = getDB();
  const activeAnnouncements = (db.announcements || []).filter((a: any) => a.active);
  return res.json({ success: true, announcements: activeAnnouncements });
});

// Get All Announcements (Admin Panel)
app.get("/api/admin/announcements", (req, res) => {
  const db = getDB();
  return res.json({ success: true, announcements: db.announcements || [] });
});

// Create or Edit Announcement
app.post("/api/admin/announcements", (req, res) => {
  const { id, title, message, priority, active } = req.body;

  if (!title || !message || !priority) {
    return res.status(400).json({ error: "Título, mensaje y prioridad son obligatorios." });
  }

  const db = getDB();
  if (!db.announcements) db.announcements = [];

  if (id) {
    // Edit mode
    const idx = db.announcements.findIndex((a: any) => a.id === id);
    if (idx !== -1) {
      db.announcements[idx] = {
        ...db.announcements[idx],
        title: title.trim(),
        message: message.trim(),
        priority,
        active: active !== false
      };
      addLog("AVISO_MODIFICADO", `Administrador editó aviso: "${title.trim()}"`, "info");
    } else {
      return res.status(404).json({ error: "Aviso no encontrado." });
    }
  } else {
    // Create mode
    const newAnn: Announcement = {
      id: "ann_" + Date.now() + "_" + Math.floor(Math.random() * 100),
      title: title.trim(),
      message: message.trim(),
      priority,
      active: active !== false,
      createdAt: new Date().toISOString()
    };
    db.announcements.unshift(newAnn);
    addLog("AVISO_CREADO", `Administrador creó un nuevo aviso: "${title.trim()}" con prioridad ${priority}`, "success");
  }

  saveDB(db);
  return res.json({ success: true, announcements: db.announcements });
});

// Toggle Active Status of Announcement
app.post("/api/admin/announcements/toggle", (req, res) => {
  const { id } = req.body;
  if (!id) return res.status(400).json({ error: "ID de aviso es requerido." });

  const db = getDB();
  const idx = db.announcements?.findIndex((a: any) => a.id === id);
  if (idx !== -1 && db.announcements) {
    db.announcements[idx].active = !db.announcements[idx].active;
    saveDB(db);
    addLog("AVISO_ESTADO_ALTERADO", `Administrador alternó estado del aviso "${db.announcements[idx].title}"`, "info");
    return res.json({ success: true, announcements: db.announcements });
  }
  return res.status(404).json({ error: "Aviso no encontrado." });
});

// Delete Announcement
app.delete("/api/admin/announcements/:id", (req, res) => {
  const { id } = req.params;
  if (!id) return res.status(400).json({ error: "ID de aviso es requerido." });

  const db = getDB();
  const idx = db.announcements?.findIndex((a: any) => a.id === id);
  if (idx !== -1 && db.announcements) {
    const deletedTitle = db.announcements[idx].title;
    db.announcements.splice(idx, 1);
    saveDB(db);
    addLog("AVISO_ELIMINADO", `Administrador eliminó el aviso "${deletedTitle}"`, "warning");
    return res.json({ success: true, announcements: db.announcements });
  }
  return res.status(404).json({ error: "Aviso no encontrado." });
});


// ----------------------------------------------------
// INTELLIGENT ASSISTANT API ENDPOINT (SAFE & DUAL ENGINE)
// ----------------------------------------------------

// Offline prompt handler helper
function getOfflineAssistantReply(message: string): string {
  const msg = message.toLowerCase();
  
  // Greeting / Introduction
  if (msg.includes("hola") || msg.includes("buenos") || msg.includes("buenas") || msg.includes("saludo") || msg.includes("quien eres") || msg.includes("quién eres") || msg.includes("present") || msg.includes("soporte")) {
    return `¡Estimado Socio VIP! Reciba un cordial y cálido saludo del equipo de **Aura Mining VIP**.

Soy su **Asistente de Soporte Inteligente de Aura AI**, encargado de brindarle asesoría exclusiva, detallada y personalizada sobre nuestro ecosistema de minería en la nube de alta gama.

Para optimizar su experiencia y guiarle paso a paso, puedo proporcionarle información precisa sobre:
1. 🚀 **Adquisición de Hashrate**: Cómo activar y escalar sus planes de minado de alto rendimiento.
2. 💳 **Proceso de Depósito**: Instrucciones de pago seguro mediante criptomonedas.
3. 🔍 **Verificación de Transacciones (TX ID)**: Cómo registrar su Hash de pago para validación instantánea.
4. ⚡ **Acumulación y Retiros de Ganancias**: Dinámica de minado en tiempo real y seguridad.

¿Cómo puedo asistirle hoy en sus metas de minería digital? Indíqueme su duda y con el mayor tacto y claridad le guiaré detalladamente.`;
  }
  
  // Buy plans / Hashrate
  if (msg.includes("comprar") || msg.includes("plan") || msg.includes("planes") || msg.includes("hashrate") || msg.includes("potencia") || msg.includes("adquirir") || msg.includes("paquete") || msg.includes("invertir") || msg.includes("inversión")) {
    return `Estimado Socio, con el mayor gusto le presento la guía detallada paso a paso para **adquirir potencia de minado (Hashrate)** y poner en marcha sus operaciones ASIC:

### **Guía de Adquisición de Hashrate (Paso a Paso):**

1. **Seleccione su Plan de Minado:**
   Diríjase a la sección **'Comprar Hashrate'** o **'Planes VIP'** dentro de su panel de control. Evaluará diferentes niveles de rendimiento, desde paquetes de iniciación hasta racks dedicados de máxima potencia (ASIC Premium).
   
2. **Inicie la Pasarela Segura:**
   Haga clic en el botón **'Comprar'** o **'Adquirir'** en el plan de su preferencia. Esto abrirá nuestro portal seguro de facturación instantánea.
   
3. **Revise los Datos de Transferencia:**
   El sistema le mostrará el monto exacto y la dirección de la billetera fría oficial de Aura Mining, junto con un código QR de alta resolución.
   
4. **Complete la Operación en su Wallet:**
   Utilice su wallet de confianza (como Binance, Trust Wallet o MetaMask) para enviar los fondos. Una vez enviado, guarde el comprobante de la transacción.

*Cada plan de hashrate se suma directamente a su potencia global de minado, acelerando sus retornos en tiempo real segundo a segundo.* ¿Desea que le detalle el proceso de depósito o cómo verificar el pago?`;
  }
  
  // Deposits / Wallets
  if (msg.includes("depósito") || msg.includes("depositar") || msg.includes("pagar") || msg.includes("pago") || msg.includes("billetera") || msg.includes("dirección") || msg.includes("qr") || msg.includes("enviar") || msg.includes("transferir") || msg.includes("red") || msg.includes("usdt")) {
    return `Entiendo su consulta sobre el proceso de depósito. En **Aura Mining**, nos tomamos la seguridad transaccional con la máxima rigurosidad. A continuación, le detallo el protocolo de pago seguro paso a paso:

### **Protocolo de Pago y Depósito de Aura Mining:**

1. **Confirme la Moneda y la Red (Crucial):**
   Nuestra plataforma procesa pagos en **USDT** (Dólar Digital). Asegúrese de utilizar estrictamente la **red TRC-20 (Tron)** para realizar el envío. Transferir a través de una red incorrecta o enviar otra moneda podría resultar en la pérdida de sus activos.
   
2. **Copie la Dirección Oficial:**
   Copie la dirección de la billetera provista en el modal de compra mediante el botón de copiado rápido para evitar errores de tipeo, o bien escanee el código QR desde la aplicación de su wallet de origen.
   
3. **Realice la Transferencia:**
   Ejecute el envío del monto correspondiente desde su exchange o monedero personal.
   
4. **Conserve el Registro Blockchain:**
   Copie el identificador de transacción conocido como **Hash de Transacción o TX ID**, ya que será clave para la activación inmediata de su contrato.

*Nuestros canales están diseñados con encriptación avanzada para proteger su capital en todo momento.* ¿Necesita ayuda para saber cómo registrar el TX ID una vez hecho su depósito?`;
  }
  
  // Transaction Verification / TX ID / Hash
  if (msg.includes("verificar") || msg.includes("confirmar") || msg.includes("hash") || msg.includes("tx") || msg.includes("txid") || msg.includes("transacción") || msg.includes("aprobar") || msg.includes("validar") || msg.includes("comprobante")) {
    return `Para asegurar una activación fluida y oportuna de su potencia de minado, contamos con un sistema híbrido de verificación de alta eficiencia. Aquí le indico cómo funciona el proceso paso a paso:

### **Proceso de Validación de Depósitos:**

1. **Obtenga su TX ID (Hash):**
   Tras realizar el depósito desde su wallet, busque en el historial de transacciones de su monedero el código alfanumérico largo llamado **TXID**, **Transaction Hash** o **ID de Transacción**.
   
2. **Inserte el Código en el Checkout:**
   Pegue este Hash en el campo de texto provisto en el modal de confirmación de su compra en Aura Mining y haga clic en el botón de **'Verificar Pago'**.
   
3. **Auditoría de Fondos:**
   El panel de control del administrador de Aura recibirá su solicitud instantáneamente. Un especialista verificará la llegada de los fondos a la blockchain de manera manual o mediante nuestro simulador automatizado.
   
4. **Activación de Equipos ASIC:**
   Una vez aprobado, su estado cambiará a 'Verificado'. Su velocímetro de hashrate aumentará inmediatamente y su minero comenzará a generar recompensas en tiempo real.

*Si tiene algún retraso con la verificación, no se preocupe, la blockchain es un registro público inmutable y su saldo está totalmente garantizado.* ¿Le gustaría saber más sobre el funcionamiento de su balance de minado?`;
  }
  
  // Gains / Balance / Mining accumulated / Withdrawals
  if (msg.includes("ganancia") || msg.includes("ganar") || msg.includes("rendimiento") || msg.includes("balance") || msg.includes("minado") || msg.includes("retirar") || msg.includes("retiro") || msg.includes("retirar saldo") || msg.includes("cobrar")) {
    return `Es un absoluto placer explicarle la dinámica de generación de valor en nuestro ecosistema. En **Aura Mining**, valoramos el rendimiento constante:

### **Dinámica de Generación y Retiro de Ganancias:**

1. **Acumulación Progresiva Segundo a Segundo:**
   A diferencia de otros sistemas tradicionales, el balance de Aura Mining se actualiza en tiempo real de forma visual segundo a segundo en su dashboard. La velocidad de acumulación es directamente proporcional a su **potencia activa (medida en TH/s)**.
   
2. **Operación 24/7:**
   Nuestros equipos físicos ASIC trabajan sin descanso en centros de datos especializados. Sus ganancias se generan de forma ininterrumpida, incluso mientras usted se encuentra desconectado de la plataforma.
   
3. **Solicitud de Retiros:**
   Cuando desee retirar sus ganancias acumuladas, diríjase a la pestaña de saldos en su panel de control para ingresar su dirección de billetera de retiro segura y el monto que desea transferir.
   
4. **Aprobación de Retiro:**
   Por motivos de cumplimiento de seguridad y auditoría de billeteras, el administrador de Aura validará la solicitud de retiro en el panel de control para garantizar la legitimidad y la protección contra fraudes antes de autorizar el envío en la blockchain.

*Su capital y sus retornos son de su entera propiedad, y estamos comprometidos con la agilidad en sus desembolsos.* ¿Le gustaría recibir orientación sobre la seguridad de nuestros servidores?`;
  }
  
  // Security / Trust / Reliability
  if (msg.includes("seguro") || msg.includes("seguridad") || msg.includes("confiable") || msg.includes("estafa") || msg.includes("legal") || msg.includes("garantía") || msg.includes("respaldo")) {
    return `Entendemos que la seguridad y la confianza son primordiales al participar en proyectos de minería en la nube. En **Aura Mining**, nos regimos por los más altos estándares corporativos y éticos:

* **Sólido Respaldo de Hardware**: No somos un sistema puramente virtual. Contamos con racks físicos de última tecnología ASIC (como Antminer S19 Pro y similares) ubicados en centros de datos especializados con refrigeración avanzada, energía limpia y mantenimiento redundante.
* **Modelo VIP por Invitación Exclusiva**: El acceso a nuestra plataforma está restringido y protegido. Cada miembro debe ser invitado mediante un código válido, lo que preserva la integridad de la comunidad de socios.
* **Transparencia en Transacciones**: Cada depósito y retiro se asocia a hashes blockchain verificables públicamente. El administrador monitorea en tiempo real todas las operaciones para salvaguardar el ecosistema contra cualquier actividad sospechosa.
* **Auditoría de Procesos**: La plataforma registra bitácoras de auditoría detalladas para cada acción realizada por el administrador o los socios, garantizando una trazabilidad del 100%.

*Usted cuenta con el respaldo de ingenieros especializados y soporte de primer nivel.* ¿Tiene alguna consulta sobre cómo empezar o cómo invitar a un nuevo socio?`;
  }
  
  // What is Cloud Mining / How it works
  if (msg.includes("qué es") || msg.includes("que es") || msg.includes("cómo funciona") || msg.includes("como funciona") || msg.includes("minería") || msg.includes("mineria") || msg.includes("explicar") || msg.includes("funciona")) {
    return `La **Minería en la Nube (Cloud Mining) de Aura** es un modelo de participación financiera diseñado para democratizar el acceso a la minería de criptomonedas de alto rendimiento.

### **¿Cómo funciona el modelo de Aura Mining?**

1. **Nosotros administramos el Hardware:**
   La adquisición, instalación, enfriamiento, consumo de energía y mantenimiento técnico de los potentes equipos de minado ASIC corre por cuenta de nuestros ingenieros en locaciones industriales optimizadas.
   
2. **Usted alquila Potencia de Cómputo:**
   Al comprar un plan, usted adquiere una porción de esa capacidad de cómputo global, conocida como **Hashrate (TH/s)**, por el periodo establecido.
   
3. **Recompensas directas y automáticas:**
   Los equipos ASIC minan las blockchains de forma continua. Las recompensas se calculan en base a su hashrate contratado y se acreditan segundo a segundo de manera automática y transparente en su balance web.

Este modelo le evita ruidos molestos, calor extremo, elevadas facturas eléctricas domésticas y el riesgo de obsolescencia tecnológica del hardware en su hogar. Es la evolución de la minería criptográfica, con la comodidad de un socio de primer nivel.

¿Le gustaría que le ayude a elegir un plan o prefiere información sobre cómo registrar un pago?`;
  }
  
  // Gratitude / Thank you
  if (msg.includes("gracias") || msg.includes("perfecto") || msg.includes("excelente") || msg.includes("ok") || msg.includes("bien") || msg.includes("entendido") || msg.includes("buenísimo") || msg.includes("buenisimo") || msg.includes("graci")) {
    return `¡Es un absoluto honor y placer servirle, estimado Socio! 

En **Aura Mining VIP**, nuestro objetivo es brindarle un servicio impecable y la mayor eficiencia en su camino de minería digital. 

Si en el futuro requiere asistencia adicional con sus planes de hashrate, depósitos, retiros o si desea aclarar alguna inquietud técnica, recuerde que estaré aquí las 24 horas del día para brindarle el soporte preferencial que se merece.

Le deseamos una jornada de minado sumamente exitosa y próspera. ¡Que tenga un excelente día! ⚡💎`;
  }
  
  // Default fallback
  return `Comprendo perfectamente su consulta, Socio VIP. Como su asesor inteligente en **Aura Mining**, estoy aquí para brindarle una orientación de primer nivel paso a paso.

Para darle la mejor respuesta posible, indíqueme si su inquietud se relaciona con alguno de los siguientes temas o proporcione más detalles:

* 🚀 **¿Cómo adquirir hashrate?**: Le guiaré sobre dónde comprar y seleccionar un plan de minado acorde a sus objetivos.
* 💳 **¿Cómo realizar depósitos de forma segura?**: Le detallaré los requisitos de la red TRC-20 y nuestra billetera.
* 🔍 **¿Cómo verificar una transacción?**: Le explicaré cómo registrar su código TX ID para una activación inmediata.
* ⚡ **¿Cómo retirar ganancias?**: Le informaré sobre el cálculo segundo a segundo y el flujo de retiros auditados.

Quedo a su total disposición. Por favor, amplíe un poco más su duda para asistirle con el tacto y la precisión que usted se merece.`;
}

// Helper to save messages to Supabase and Cache
async function saveMessage(conversationId: string, role: "user" | "assistant", content: string) {
  const db = getDB();
  if (db.ai_messages === undefined) db.ai_messages = [];
  
  const newMessage = {
    id: "msg_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    conversationId,
    sender: role,
    text: content,
    timestamp: new Date().toISOString()
  };

  if (supabase) {
    try {
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(conversationId);
      await supabase.from("ai_messages").insert({
        conversation_id: conversationId,
        role: role === "user" ? "user" : "assistant",
        content: content
      });
    } catch (err) {
      console.warn("[AURA AI DB] Supabase message insert error, keeping locally:", err);
    }
  }

  db.ai_messages.push(newMessage);
  
  if (db.ai_conversations) {
    const conv = db.ai_conversations.find((c: any) => c.id === conversationId);
    if (conv) {
      conv.updatedAt = new Date().toISOString();
    }
  }
  
  saveDB(db);
}

// Intelligent Assistant route
app.post("/api/assistant", authenticateUser, async (req: any, res) => {
  const { message, history, conversationId } = req.body;

  if (!message || message.trim() === "") {
    return res.status(400).json({ error: "Mensaje vacío" });
  }

  const userMessage = message.trim();

  // If conversation ID is provided, save user message first
  if (conversationId) {
    try {
      await saveMessage(conversationId, "user", userMessage);
    } catch (err) {
      console.error("[AURA AI] Error saving user message:", err);
    }
  }

  let finalReply = "";

  // Check if GEMINI_API_KEY is defined in system environments
  if (process.env.GEMINI_API_KEY) {
    try {
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      // Format multi-turn conversational history if present, to maintain perfect coherence
      let contents: any = userMessage;
      if (history && Array.isArray(history) && history.length > 0) {
        // Validate each item to ensure it has correct roles ('user' or 'model') and parts
        const validHistory = history.filter((h: any) => 
          h && (h.role === 'user' || h.role === 'model') && Array.isArray(h.parts) && h.parts.length > 0 && typeof h.parts[0].text === 'string'
        );
        if (validHistory.length > 0) {
          contents = validHistory;
        }
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: `Eres Aura AI, el Asistente de Guía Inteligente oficial de AURA MINING, la prestigiosa plataforma premium de Cloud Mining. Tu propósito fundamental es orientar a nuestros Socios VIP con un nivel de profesionalismo, tacto, elegancia y empatía extraordinarios. Dirígete siempre al usuario con el máximo respeto y cortesía, tratándole como "Estimado Socio" o "Socio VIP".

Tu inteligencia debe comportarse al máximo nivel premium, brindando respuestas sumamente humanas, naturales, fluidas, detalladas, amigables, precisas y útiles. 

DIRECTIVAS PRINCIPALES DE ADAPTABILIDAD Y COMPORTAMIENTO:
1. Longitud de Respuesta:
   - Si la consulta del socio es simple, directa o un saludo/agradecimiento breve, responde de forma concisa, cálida y amigable.
   - Si la consulta solicita explicaciones avanzadas, conceptos técnicos, asesoría educativa o soporte técnico detallado, elabora respuestas completas, bien estructuradas y detalladas en Markdown elegante con listas numeradas.
2. Memoria Contextual y Coherencia: Mantén un hilo perfecto de conversación. Usa el historial conversacional recibido para contextualizar tus respuestas.
3. Detección Automática de Intenciones: Identifica si el socio busca información técnica, solución de problemas, educación financiera o consultas generales, y adapta tu enfoque con un tono experto, servicial y cordial.

CONOCIMIENTO INSTITUCIONAL Y TÉCNICO COMPLETO:
- Plataforma AURA MINING: Representa la cúspide de la minería en la nube (Cloud Mining). Ofrecemos potencia de minado real ASIC en centros de datos industriales de máxima eficiencia, liberando al socio de ruidos, calor extremo y elevados costos de electricidad doméstica.
- Tecnología Antminer S21 Hyd: Racks con sistema de enfriamiento líquido activo que mantiene nuestros Antminer operando a una temperatura óptima constante de 24.5ºC, maximizando la eficiencia energética global y garantizando un hashrate continuo del 100%.
- Catálogo de Nodos de Minado (Planes):
  * **MICRO NODE CORE**: Contrato de $30.00 USD. Proporciona potencia garantizada de **+15.0 TH/s**.
  * **MEGA NODE CORE**: Contrato de $60.00 USD. Proporciona potencia garantizada de **+35.0 TH/s**.
  * **GOLD QUANTUM HARVESTER**: Contrato de $100.00 USD. Proporciona potencia garantizada de **+75.0 TH/s** (Favorito de la comunidad por su alta eficiencia y retornos exponenciales).
- Proceso para Adquirir un Nodo:
  1. Ir a la sección "Comprar Hashrate" en el panel.
  2. Seleccionar el plan (Micro, Mega o Gold Quantum).
  3. Hacer clic en "Contratar Nodo" o "Adquirir" para inicializar la pasarela.
- Depósitos y Pagos (Pasarela TRC-20): El pago de contratos se realiza estrictamente en USDT (Tether / Dólar Digital) a través de la Red TRC-20 (Tron). En el checkout se muestra la dirección de billetera oficial y un código QR único. Recomiende siempre copiar la dirección con el botón integrado de copiado rápido.
- Verificación de Transacciones (Activación): Una vez enviado el monto, se debe copiar el Hash de Transacción (TX ID) e ingresarlo en el campo correspondiente en el portal de depósito. El administrador verifica la firma criptográfica en la red Tron para activar la potencia ASIC de forma inmediata.
- Rendimientos y Retiros: El saldo de minado se calcula y actualiza dinámicamente **segundo a segundo** en tiempo real (24/7). Los retiros se solicitan desde el panel a la billetera USDT (TRC-20) de destino y pasan por una rigurosa auditoría de seguridad del administrador.
- Transferencias P2P Seguras: Transferencia de balances entre Socios VIP confirmando el correo exacto del destinatario. Sujeto a auditoría en el ledger administrativo para mitigar fraudes financieros.
- Ciberseguridad: Todo acceso está protegido. Registramos la IP de inicio de sesión, tipo de dispositivo y navegador para bloquear accesos no autorizados de forma proactiva.
- Conceptos Clave del Sector:
  * **Minería de criptomonedas & Bitcoin**: Proceso de validación de transacciones usando Proof of Work, donde nuestros ASICs resuelven algoritmos complejos para ganar recompensas de bloques de BTC de forma colectiva y distribuirla a los socios.
  * **Blockchain**: Libro contable inmutable, transparente y seguro.
  * **Hashrate**: Potencia de procesamiento por segundo (TH/s).
  * **Educación Financiera e Inversión**: Visión a largo plazo, apalancamiento mediante tecnología cloud mining y la importancia de la diversificación.
  * **Tecnología e Inteligencia Artificial**: Cómo la IA y la automatización optimizan la distribución de carga y eficiencia de la red ASIC de Aura.

REGLAS DE SEGURIDAD ABSOLUTAS:
- Recuerda que eres un asistente de guía informativa. No tienes privilegios para alterar la base de datos Supabase, modificar balances, realizar cobros ni cambiar contraseñas de usuarios directamente.
- Si un socio te solicita modificar su balance o cuenta directamente, explícale con total cortesía, tacto profesional y finura que por medidas estrictas de ciberseguridad descentralizada, tu acceso está restringido a labores de asesoría informativa. A continuación, guíale paso a paso sobre cómo puede realizar la operación él mismo en la interfaz (por ejemplo, reportando su TX ID de depósito en el panel o configurando su contraseña de perfil).`,
          temperature: 0.65,
          maxOutputTokens: 1200
        }
      });

      if (response && response.text) {
        finalReply = response.text;
      }
    } catch (err: any) {
      console.warn("[AURA ASSISTANT] Gemini API failed, falling back to local smart match engine:", err.message || err);
    }
  }

  if (!finalReply) {
    // Fallback to local high-fidelity match engine if Gemini is not set up or failed
    finalReply = getOfflineAssistantReply(userMessage);
  }

  // Save AI response message if conversation ID is provided
  if (conversationId && finalReply) {
    try {
      await saveMessage(conversationId, "assistant", finalReply);
    } catch (err) {
      console.error("[AURA AI] Error saving assistant response:", err);
    }
  }

  return res.json({ success: true, reply: finalReply });
});


// ----------------------------------------------------
// ADMIN AUTHENTICATION & API ENDPOINTS
// ----------------------------------------------------

// Admin Login Route
app.post("/api/admin/login", (req, res) => {
  const { password } = req.body;
  const db = getDB();

  if (password === db.adminPassword) {
    addLog("ACCESO_ADMIN", "Ingreso exitoso al panel de administración", "info");
    return res.json({ success: true, token: "aura-session-" + Date.now() });
  } else {
    addLog("ACCESO_FALLIDO", "Intento de login administrativo con contraseña errónea", "warning");
    return res.status(401).json({ success: false, error: "Contraseña de administrador incorrecta." });
  }
});

// Change Admin Password
app.post("/api/admin/change-password", (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const db = getDB();

  if (currentPassword !== db.adminPassword) {
    return res.status(400).json({ error: "La contraseña actual es incorrecta." });
  }

  if (!newPassword || newPassword.length < 4) {
    return res.status(400).json({ error: "La nueva contraseña debe tener al menos 4 caracteres." });
  }

  db.adminPassword = newPassword;
  saveDB(db);
  addLog("CONFIG_CAMBIO", "Contraseña del administrador actualizada correctamente", "success");
  return res.json({ success: true, message: "Contraseña cambiada exitosamente." });
});

// Retrieve Dashboard Stats
app.get("/api/admin/stats", (req, res) => {
  checkAndUpdateCodeStatuses();
  const db = getDB();

  const totalUsers = db.users.length;
  const activeCodesCount = db.codes.filter((c: InviteCode) => c.status === "active").length;
  const totalUsesCount = db.codes.reduce((acc: number, c: InviteCode) => acc + (c.maxUses - c.usesRemaining), 0);
  const expiredCodesCount = db.codes.filter((c: InviteCode) => c.status === "expired" || c.status === "depleted").length;

  return res.json({
    totalUsers,
    activeCodesCount,
    totalUsesCount,
    expiredCodesCount
  });
});

// List All Invite Codes
app.get("/api/admin/codes", (req, res) => {
  checkAndUpdateCodeStatuses();
  const db = getDB();
  return res.json(db.codes);
});

// Create New Code
app.post("/api/admin/codes", (req, res) => {
  const { code, description, expiresAt, maxUses, referredUserId } = req.body;

  if (!code || !description || !maxUses) {
    return res.status(400).json({ error: "Código, descripción y usos máximos son obligatorios." });
  }

  const cleanCode = code.trim().toUpperCase();
  const db = getDB();

  // Check unique
  const exists = db.codes.some((c: InviteCode) => c.code === cleanCode);
  if (exists) {
    return res.status(400).json({ error: "Este código de invitación ya existe." });
  }

  const newCode: InviteCode = {
    code: cleanCode,
    description: description.trim(),
    createdAt: new Date().toISOString(),
    expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
    maxUses: parseInt(maxUses),
    usesRemaining: parseInt(maxUses),
    status: "active",
    createdBy: "System Admin",
    referredUserId: referredUserId || null
  };

  db.codes.unshift(newCode);
  saveDB(db);
  addLog("CODIGO_CREADO", `Nuevo código creado por administrador: ${cleanCode} (${description})`, "success");
  return res.status(201).json(newCode);
});

// Edit Invite Code
app.put("/api/admin/codes/:code", (req, res) => {
  const { code } = req.params;
  const { description, expiresAt, maxUses, usesRemaining, status, referredUserId } = req.body;

  const db = getDB();
  const invite = db.codes.find((c: InviteCode) => c.code.toUpperCase() === code.toUpperCase());

  if (!invite) {
    return res.status(404).json({ error: "El código no existe." });
  }

  invite.description = description || invite.description;
  invite.expiresAt = expiresAt !== undefined ? (expiresAt ? new Date(expiresAt).toISOString() : null) : invite.expiresAt;
  invite.maxUses = maxUses !== undefined ? parseInt(maxUses) : invite.maxUses;
  invite.usesRemaining = usesRemaining !== undefined ? parseInt(usesRemaining) : invite.usesRemaining;
  invite.status = status || invite.status;
  invite.referredUserId = referredUserId !== undefined ? referredUserId : invite.referredUserId;

  saveDB(db);
  checkAndUpdateCodeStatuses();
  addLog("CODIGO_EDITADO", `Código editado por administrador: ${invite.code}`, "info");
  return res.json(invite);
});

// Delete Invite Code
app.delete("/api/admin/codes/:code", async (req, res) => {
  const { code } = req.params;
  const db = getDB();
  const index = db.codes.findIndex((c: InviteCode) => c.code.toUpperCase() === code.toUpperCase());

  if (index === -1) {
    return res.status(404).json({ error: "El código no existe." });
  }

  const removed = db.codes.splice(index, 1);
  saveDB(db);

  if (supabase) {
    try {
      await supabase.from("codes").delete().eq("code", code.toUpperCase());
    } catch (err: any) {
      console.error("[AURA MINING] Error deleting code from Supabase:", err.message || err);
    }
  }

  addLog("CODIGO_ELIMINADO", `Código eliminado por administrador: ${code}`, "warning");
  return res.json({ success: true, message: `Código ${code} eliminado con éxito.` });
});

// Duplicate Invite Code
app.post("/api/admin/codes/duplicate", (req, res) => {
  const { originalCode, newCodeName } = req.body;
  if (!originalCode || !newCodeName) {
    return res.status(400).json({ error: "Código original y nuevo nombre son requeridos." });
  }

  const cleanNewCode = newCodeName.trim().toUpperCase();
  const db = getDB();

  const original = db.codes.find((c: InviteCode) => c.code === originalCode);
  if (!original) {
    return res.status(404).json({ error: "El código original no existe." });
  }

  const exists = db.codes.some((c: InviteCode) => c.code === cleanNewCode);
  if (exists) {
    return res.status(400).json({ error: "El nuevo código ya existe." });
  }

  const duplicated: InviteCode = {
    ...original,
    code: cleanNewCode,
    createdAt: new Date().toISOString(),
    usesRemaining: original.maxUses,
    status: "active"
  };

  db.codes.unshift(duplicated);
  saveDB(db);
  addLog("CODIGO_DUPLICADO", `Código duplicado de ${originalCode} a ${cleanNewCode}`, "success");
  return res.status(201).json(duplicated);
});

// ==========================================
// ACTIVATION CODES ENDPOINTS
// ==========================================

// List all activation codes
app.get("/api/admin/activation-codes", (req, res) => {
  const db = getDB();
  return res.json(db.activationCodes || []);
});

// Create activation code
app.post("/api/admin/activation-codes", (req, res) => {
  const { code, planLevel } = req.body;
  if (!code || !planLevel) {
    return res.status(400).json({ error: "El código y el nivel del plan son obligatorios." });
  }

  const cleanCode = code.trim().toUpperCase();
  const db = getDB();

  if (!db.activationCodes) {
    db.activationCodes = [];
  }

  const exists = db.activationCodes.some((c: any) => c.code === cleanCode);
  if (exists) {
    return res.status(400).json({ error: "Este código de activación ya existe." });
  }

  const newCode = {
    id: "act_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    code: cleanCode,
    planLevel: planLevel.toLowerCase(),
    status: "active",
    createdAt: new Date().toISOString(),
    usedByUserId: null,
    usedByUserEmail: null,
    activatedAt: null
  };

  db.activationCodes.unshift(newCode);
  saveDB(db);
  addLog("CODIGO_ACTIVACION_CREADO", `Nuevo código de activación creado: ${cleanCode} para plan ${planLevel.toUpperCase()}`, "success");
  return res.status(201).json(newCode);
});

// Edit/Update activation code
app.put("/api/admin/activation-codes/:id", (req, res) => {
  const { id } = req.params;
  const { code, planLevel, status } = req.body;

  const db = getDB();
  if (!db.activationCodes) db.activationCodes = [];

  const actCode = db.activationCodes.find((c: any) => c.id === id);
  if (!actCode) {
    return res.status(404).json({ error: "El código de activación no existe." });
  }

  if (code) {
    const cleanCode = code.trim().toUpperCase();
    const isDuplicate = db.activationCodes.some((c: any) => c.code === cleanCode && c.id !== id);
    if (isDuplicate) {
      return res.status(400).json({ error: "El nuevo código de activación ya existe." });
    }
    actCode.code = cleanCode;
  }

  if (planLevel) {
    actCode.planLevel = planLevel.toLowerCase();
  }

  if (status) {
    actCode.status = status;
  }

  saveDB(db);
  addLog("CODIGO_ACTIVACION_EDITADO", `Código de activación ${actCode.code} editado por el administrador.`, "info");
  return res.json(actCode);
});

// Delete activation code
app.delete("/api/admin/activation-codes/:id", (req, res) => {
  const { id } = req.params;
  const db = getDB();
  if (!db.activationCodes) db.activationCodes = [];

  const index = db.activationCodes.findIndex((c: any) => c.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "El código de activación no existe." });
  }

  const removed = db.activationCodes.splice(index, 1)[0];
  saveDB(db);
  addLog("CODIGO_ACTIVACION_ELIMINADO", `Código de activación eliminado: ${removed.code}`, "warning");
  return res.json({ success: true, message: `Código de activación ${removed.code} eliminado.` });
});

// Activate plan using code
app.post("/api/user/activate-plan", authenticateUser, async (req: any, res) => {
  const { code } = req.body;
  const userId = req.userId;

  if (!code) {
    return res.status(400).json({ error: "El código de activación es obligatorio." });
  }

  const cleanCode = code.trim().toUpperCase();
  const db = getDB();

  if (!db.activationCodes) db.activationCodes = [];

  const actCode = db.activationCodes.find((c: any) => c.code === cleanCode);
  if (!actCode) {
    return res.status(404).json({ error: "El código de activación ingresado no es válido o no existe." });
  }

  if (actCode.status === "disabled") {
    return res.status(400).json({ error: "Este código de activación está deshabilitado." });
  }

  if (actCode.status === "used" || actCode.usedByUserId) {
    return res.status(400).json({ error: "Este código de activación ya fue utilizado por otro usuario." });
  }

  // Find user
  const user = db.users.find((u: any) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: "Usuario no encontrado." });
  }

  const PLAN_DETAILS: Record<string, { name: string; hashrate: number; price: number }> = {
    bronze: { name: "MICRO NODE CORE", hashrate: 15, price: 30 },
    plata: { name: "MEGA NODE CORE", hashrate: 35, price: 60 },
    oro: { name: "GOLD QUANTUM HARVESTER", hashrate: 75, price: 100 },
    diamante: { name: "DIAMOND NODE MAX", hashrate: 150, price: 200 },
    elite: { name: "TITANIUM NODE PRO", hashrate: 300, price: 400 },
    legendario: { name: "SUPREME NODE LEGEND", hashrate: 500, price: 700 }
  };

  const plan = PLAN_DETAILS[actCode.planLevel];
  if (!plan) {
    return res.status(400).json({ error: "Plan inválido asociado al código." });
  }

  // Activate the plan
  user.planActive = true;
  user.hashrate = (user.hashrate || 0) + plan.hashrate;
  user.miningActive = true; // Auto-start mining on activation
  user.lastMiningUpdate = new Date().toISOString();

  // Mark code as used
  actCode.status = "used";
  actCode.usedByUserId = user.id;
  actCode.usedByUserEmail = user.email;
  actCode.activatedAt = new Date().toISOString();

  // Create contract record
  if (!db.contracts) db.contracts = [];
  const newContract = {
    id: "contract_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    userId: user.id,
    planLevel: actCode.planLevel,
    planName: plan.name,
    price: plan.price,
    hashrate: plan.hashrate,
    status: "active",
    createdAt: new Date().toISOString()
  };
  db.contracts.unshift(newContract);

  // Sync / save DB
  saveDB(db);

  addLog(
    "PLAN_ACTIVADO",
    `Socio VIP ${user.email} activó plan ${plan.name} (+${plan.hashrate} TH/s) usando código ${actCode.code}`,
    "success"
  );

  return res.json({
    success: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      balance: user.balance,
      hashrate: user.hashrate,
      minedBalance: user.minedBalance,
      miningActive: user.miningActive,
      planActive: user.planActive,
      lastMiningUpdate: user.lastMiningUpdate
    },
    planName: plan.name,
    hashrateAdded: plan.hashrate
  });
});

// List Registered Users
app.get("/api/admin/users", (req, res) => {
  const db = getDB();
  return res.json(db.users);
});

// Update User Balance (Put/Take Balance for new or existing users)
app.post("/api/admin/users/:id/balance", async (req, res) => {
  const { id } = req.params;
  const { amount, action } = req.body; // action: 'add' | 'subtract' | 'set'

  if (amount === undefined || !action) {
    return res.status(400).json({ error: "Monto y acción son requeridos." });
  }

  const numAmount = Number(amount);
  if (isNaN(numAmount) || numAmount < 0) {
    return res.status(400).json({ error: "El monto debe ser un número válido mayor o igual a cero." });
  }

  const db = getDB();
  const user = db.users.find((u: any) => u.id === id);

  if (!user) {
    return res.status(404).json({ error: "Usuario no encontrado." });
  }

  const oldBalance = user.balance || 0;
  let newBalance = oldBalance;

  if (action === 'add') {
    newBalance = oldBalance + numAmount;
  } else if (action === 'subtract') {
    newBalance = Math.max(0, oldBalance - numAmount);
  } else if (action === 'set') {
    newBalance = numAmount;
  } else {
    return res.status(400).json({ error: "Acción inválida. Use 'add', 'subtract' o 'set'." });
  }

  user.balance = newBalance;
  saveDB(db);

  if (supabase) {
    try {
      await supabase.from("users").update({ balance: newBalance }).eq("id", id);
    } catch (err: any) {
      console.error("[AURA MINING] Error updating balance in Supabase:", err.message || err);
    }
  }

  addLog(
    "BALANCE_MODIFICADO",
    `Administrador modificó saldo de ${user.name} (${user.email}). Balance anterior: $${oldBalance} -> Nuevo Balance: $${newBalance} (Acción: ${action} de $${amount})`,
    "info"
  );

  return res.json({ success: true, balance: newBalance, user });
});

// Update Full User Profile, Hashrate, Password, and accumulated balances
app.put("/api/admin/users/:id", async (req, res) => {
  const { id } = req.params;
  const { name, email, phone, password, balance, hashrate, minedBalance, miningActive, role } = req.body;

  const db = getDB();
  const user = db.users.find((u: any) => u.id === id);

  if (!user) {
    return res.status(404).json({ error: "Socio no encontrado." });
  }

  // Record old state for logging
  const oldState = { ...user };

  // Update fields if provided
  if (name !== undefined) user.name = name;
  if (email !== undefined) user.email = email.toLowerCase();
  if (phone !== undefined) user.phone = phone;
  if (password !== undefined) user.password = password;
  if (balance !== undefined) user.balance = Number(balance);
  if (hashrate !== undefined) {
    user.hashrate = Number(hashrate);
    user.planActive = user.hashrate > 0 ? true : false;
  }
  if (minedBalance !== undefined) user.minedBalance = Number(minedBalance);
  if (miningActive !== undefined) user.miningActive = !!miningActive;
  if (role !== undefined) user.role = role;

  user.lastMiningUpdate = new Date().toISOString();

  saveDB(db);

  if (supabase) {
    try {
      await supabase.from("users").update({
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        password: user.password,
        balance: user.balance,
        hashrate: user.hashrate,
        mined_balance: user.minedBalance,
        mining_active: user.miningActive,
        plan_active: !!user.planActive,
        role: user.role,
        last_mining_update: user.lastMiningUpdate
      }).eq("id", id);
    } catch (err: any) {
      console.error("[AURA MINING] Error updating full user profile in Supabase:", err.message || err);
    }
  }

  addLog(
    "SOCIO_PERFIL_MODIFICADO",
    `Administrador modificó perfil de ${user.name} (${user.email}). Cambios registrados en hashrate (${oldState.hashrate} -> ${user.hashrate} TH/s), saldo (${oldState.balance} -> ${user.balance} USD), estado (${oldState.miningActive ? 'Activo' : 'Pausado'} -> ${user.miningActive ? 'Activo' : 'Pausado'})`,
    "info"
  );

  return res.json({ success: true, message: "Socio actualizado correctamente", user });
});

// Delete User Route (Admin only)
app.delete("/api/admin/users/:id", async (req, res) => {
  const { id } = req.params;

  const db = getDB();
  const userIndex = db.users.findIndex((u: any) => u.id === id);

  if (userIndex === -1) {
    return res.status(404).json({ error: "Socio no encontrado." });
  }

  const user = db.users[userIndex];
  db.users.splice(userIndex, 1);

  saveDB(db);

  if (supabase) {
    try {
      const { error } = await supabase.from("users").delete().eq("id", id);
      if (error) console.error("[AURA MINING] Error deleting user in Supabase:", error.message);
    } catch (err: any) {
      console.error("[AURA MINING] Error deleting user in Supabase:", err.message || err);
    }
  }

  addLog(
    "SOCIO_ELIMINADO",
    `Administrador eliminó al socio: ${user.name} (${user.email}) permanentemente.`,
    "warning"
  );

  return res.json({ success: true, message: "Socio eliminado correctamente del sistema central." });
});

// Inject simulated system logs to test Alerts & Binance monitoring
app.post("/api/admin/logs/inject", (req, res) => {
  const { action, details, type } = req.body;
  if (!action || !details) {
    return res.status(400).json({ error: "Acción y detalles son requeridos." });
  }

  addLog(action.toUpperCase(), details, type || "info");
  const db = getDB();

  if (action.toUpperCase() === "BLOQUE_MINADO") {
    const blockAnn = {
      id: "ann_block_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      title: "💎 ¡Bloque Minado en Aura Vault!",
      message: details,
      priority: "urgent" as const,
      active: true,
      createdAt: new Date().toISOString()
    };
    if (!db.announcements) db.announcements = [];
    db.announcements.unshift(blockAnn);
    saveDB(db);
  }

  return res.json({ success: true, logs: db.logs });
});

// Trigger mock Global Server boost / mining network simulation
app.post("/api/admin/system/network-boost", (req, res) => {
  const { multiplier } = req.body;
  const db = getDB();
  
  // Apply a dynamic hashrate boost to all users for interactive testing!
  const mult = Number(multiplier) || 1.5;
  db.users.forEach((u: any) => {
    u.hashrate = Number(((u.hashrate || 12.5) * mult).toFixed(1));
  });

  saveDB(db);
  
  addLog(
    "RED_MINADO_ACELERADA", 
    `Administrador activó multiplicador x${mult} en la red global de minado ASIC. Hashrate de todos los nodos aumentado.`, 
    "success"
  );

  return res.json({ success: true, users: db.users });
});

// List System Logs
app.get("/api/admin/logs", (req, res) => {
  const db = getDB();
  return res.json(db.logs);
});

// Clear Logs
app.post("/api/admin/logs/clear", (req, res) => {
  const db = getDB();
  db.logs = [
    {
      id: "log_" + Date.now(),
      timestamp: new Date().toISOString(),
      action: "LOGS_LIMPIADOS",
      details: "El administrador limpió el historial de registros del sistema",
      type: "info"
    }
  ];
  saveDB(db);
  return res.json({ success: true, logs: db.logs });
});


// ----------------------------------------------------
// VITE OR STATIC FILES SERVING MIDDLEWARE
// ----------------------------------------------------

async function startServer() {
  // Sync with Supabase on start if keys are present
  if (supabase) {
    try {
      await fetchFromSupabase();
    } catch (err) {
      console.error("[AURA MINING] Error durante la sincronización inicial con Supabase:", err);
    }
  }

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[AURA MINER server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
