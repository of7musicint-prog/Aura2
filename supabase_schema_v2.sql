-- ========================================================================
-- ⚡ AURA MINING VIP - SCHEMA VERSION 2.0 (ENTERPRISE PRODUCTION) ⚡
-- ========================================================================
-- This schema establishes a fully audited, highly concurrent, ledger-backed
-- financial and mining platform on Supabase.
-- All cash operations flow through the `balance_ledger` as the single source
-- of truth, with automatic cached propagation to `account_balances`.
-- ========================================================================

-- Enable necessary Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==========================================
-- 1. SYSTEM SETTINGS & PARAMETERS
-- ==========================================
CREATE TABLE IF NOT EXISTS system_settings (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  wallet_address text NOT NULL DEFAULT 'TYvU8yH22PruXfE79u5GscS9uNfGqu6dcl4',
  wallet_name text NOT NULL DEFAULT 'Billetera Corporativa Aura VIP',
  network_used text NOT NULL DEFAULT 'TRC20',
  currency text NOT NULL DEFAULT 'USDT',
  qr_code_url text DEFAULT '',
  payment_instructions text NOT NULL DEFAULT 'Realice su transferencia de USDT únicamente por la red TRC-20 de forma segura. El sistema validará su hash automáticamente.',
  maintenance_mode boolean NOT NULL DEFAULT false,
  hashrate_multiplier numeric NOT NULL DEFAULT 1.0,
  min_withdrawal_amount numeric NOT NULL DEFAULT 10.0,
  p2p_fee_percentage numeric NOT NULL DEFAULT 0.0,
  updated_at timestamp with time zone DEFAULT now()
);

-- Seed Initial System Settings
INSERT INTO system_settings (wallet_address, wallet_name, network_used, currency, payment_instructions, maintenance_mode)
VALUES ('TYvU8yH22PruXfE79u5GscS9uNfGqu6dcl4', 'Billetera Corporativa Aura VIP', 'TRC20', 'USDT', 'Realice su transferencia de USDT únicamente por la red TRC-20 de forma segura. El sistema validará su hash automáticamente.', false)
ON CONFLICT DO NOTHING;


-- ==========================================
-- 2. USERS & ROLES
-- ==========================================
CREATE TABLE IF NOT EXISTS users (
  id text PRIMARY KEY, -- Matches Supabase auth.users.id or custom uid
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text DEFAULT '',
  registration_date timestamp with time zone DEFAULT now(),
  code_used text,
  device text,
  browser text,
  ip text,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'support', 'finance', 'admin', 'super_admin')),
  password text DEFAULT 'aura', -- Fallback credential for custom authentication
  hashrate numeric NOT NULL DEFAULT 0 CHECK (hashrate >= 0),
  mined_balance numeric NOT NULL DEFAULT 0 CHECK (mined_balance >= 0),
  mining_active boolean NOT NULL DEFAULT false,
  last_mining_update timestamp with time zone DEFAULT now(),
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);


-- ==========================================
-- 3. INVITATION CODES
-- ==========================================
CREATE TABLE IF NOT EXISTS codes (
  code text PRIMARY KEY,
  description text,
  created_at timestamp with time zone DEFAULT now(),
  expires_at timestamp with time zone,
  max_uses integer NOT NULL DEFAULT 100,
  uses_remaining integer NOT NULL DEFAULT 100,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled', 'expired')),
  created_by text,
  referred_user_id text
);


-- ==========================================
-- 4. FINANCIAL LEDGER & BALANCES
-- ==========================================

-- Primary cache table (strictly synchronized with ledger)
CREATE TABLE IF NOT EXISTS account_balances (
  user_id text PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  balance numeric NOT NULL DEFAULT 0 CHECK (balance >= 0),
  mined_balance numeric NOT NULL DEFAULT 0 CHECK (mined_balance >= 0),
  updated_at timestamp with time zone DEFAULT now()
);

-- Single source of truth for all balance modifications
CREATE TABLE IF NOT EXISTS balance_ledger (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount numeric NOT NULL, -- positive for credits, negative for debits
  type text NOT NULL CHECK (type IN ('deposit', 'withdrawal', 'transfer_p2p_send', 'transfer_p2p_receive', 'mining_yield', 'contract_purchase', 'admin_adjustment')),
  reference_id text NOT NULL, -- ID of source transaction (deposit_id, withdrawal_id, transfer_id, etc.)
  description text,
  created_at timestamp with time zone DEFAULT now()
);


-- ==========================================
-- 5. CONTRACTS & MINING NODES
-- ==========================================

-- Hardware Nodes Catalog
CREATE TABLE IF NOT EXISTS mining_nodes (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL UNIQUE,
  cost numeric NOT NULL CHECK (cost >= 0),
  hashrate numeric NOT NULL CHECK (hashrate >= 0), -- in TH/s
  daily_yield_estimate numeric NOT NULL CHECK (daily_yield_estimate >= 0), -- estimated earnings in USDT per day
  description text,
  active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now()
);

-- Seed initial nodes catalog
INSERT INTO mining_nodes (name, cost, hashrate, daily_yield_estimate, description)
VALUES 
  ('MICRO NODE CORE', 30.00, 15.0, 1.20, 'Plan básico ideal para ingresar al mundo de minado ASIC con enfriamiento de última generación.'),
  ('MEGA NODE CORE', 60.00, 35.0, 2.60, 'Nodo de rango medio balanceado, óptimo para retornos constantes con enfriamiento líquido.'),
  ('GOLD QUANTUM HARVESTER', 100.00, 75.0, 6.00, 'El gigante de rendimiento exponencial. Máximo hashrate con tecnología Antminer S21 Hyd.')
ON CONFLICT (name) DO NOTHING;

-- Active Miner Contracts
CREATE TABLE IF NOT EXISTS active_contracts (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  node_name text NOT NULL,
  cost numeric NOT NULL,
  hashrate numeric NOT NULL,
  duration_days integer NOT NULL DEFAULT 365,
  daily_yield numeric NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  started_at timestamp with time zone DEFAULT now(),
  expires_at timestamp with time zone NOT NULL,
  last_yield_payout timestamp with time zone DEFAULT now(),
  created_at timestamp with time zone DEFAULT now()
);


-- ==========================================
-- 6. QUEUE TRANSACTION TABLES (DEPOSITS, WITHDRAWALS, TRANSFERS)
-- ==========================================

CREATE TABLE IF NOT EXISTS deposits (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount numeric NOT NULL CHECK (amount > 0),
  currency text NOT NULL DEFAULT 'USDT',
  network text NOT NULL DEFAULT 'TRC20',
  wallet_address text NOT NULL,
  tx_id text UNIQUE NOT NULL, -- prevents double deposit registration
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_notes text,
  processed_by text,
  processed_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS withdrawals (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount numeric NOT NULL CHECK (amount > 0),
  fee numeric NOT NULL DEFAULT 0 CHECK (fee >= 0),
  net_amount numeric NOT NULL CHECK (net_amount > 0),
  currency text NOT NULL DEFAULT 'USDT',
  network text NOT NULL DEFAULT 'TRC20',
  destination_address text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'auditing', 'approved', 'rejected')),
  tx_id text, -- transaction hash once processed on Tron network
  admin_notes text,
  processed_by text,
  processed_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS transfers_p2p (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount numeric NOT NULL CHECK (amount > 0),
  fee numeric NOT NULL DEFAULT 0 CHECK (fee >= 0),
  status text NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'pending_verification', 'reversed')),
  created_at timestamp with time zone DEFAULT now()
);


-- ==========================================
-- 7. AUDITING, SNAPSHOTS & REPORTING
-- ==========================================

CREATE TABLE IF NOT EXISTS account_balance_snapshots (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  snapshot_date timestamp with time zone DEFAULT now(),
  balance numeric NOT NULL,
  mined_balance numeric NOT NULL,
  hashrate numeric NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS daily_balance_reports (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_date date UNIQUE NOT NULL DEFAULT CURRENT_DATE,
  total_users_registered integer NOT NULL,
  total_active_users integer NOT NULL,
  total_deposits_approved_amount numeric NOT NULL,
  total_withdrawals_paid_amount numeric NOT NULL,
  total_p2p_volume_amount numeric NOT NULL,
  total_mining_yield_paid_amount numeric NOT NULL,
  system_liabilities_amount numeric NOT NULL, -- current sum of all user balances + mined balances
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS logs (
  id text PRIMARY KEY,
  timestamp timestamp with time zone DEFAULT now(),
  action text NOT NULL,
  details text NOT NULL,
  type text NOT NULL CHECK (type IN ('success', 'error', 'info', 'warning'))
);

CREATE TABLE IF NOT EXISTS security_events (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id text REFERENCES users(id) ON DELETE SET NULL,
  event_type text NOT NULL, -- 'failed_login', 'ip_mismatch', 'password_changed', 'balance_mismatch_detected'
  severity text NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  details jsonb NOT NULL,
  ip text,
  device text,
  browser text,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_devices (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device_fingerprint text NOT NULL,
  device_name text,
  browser_name text,
  last_ip text,
  last_login timestamp with time zone DEFAULT now(),
  trusted boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE (user_id, device_fingerprint)
);


-- ==========================================
-- 8. ANNOUNCEMENTS & TICKETING
-- ==========================================
CREATE TABLE IF NOT EXISTS announcements (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  message text NOT NULL,
  priority text NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'important', 'urgent')),
  active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  read boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone DEFAULT now()
);

-- Support ticketing system
CREATE TABLE IF NOT EXISTS support_conversations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject text NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'assigned', 'resolved', 'closed')),
  assigned_to text REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS support_messages (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id uuid NOT NULL REFERENCES support_conversations(id) ON DELETE CASCADE,
  sender_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message text NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);


-- ==========================================
-- 9. AURA AI (CHAT MEMORY, HISTORIC CONTEXT & FEEDBACK)
-- ==========================================

CREATE TABLE IF NOT EXISTS ai_conversations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'Nueva Consulta con Aura AI',
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_messages (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id uuid NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_feedback (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  message_id uuid NOT NULL REFERENCES ai_messages(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating IN (1, -1)), -- 1 = Helpful (Upvote), -1 = Unhelpful (Downvote)
  comment text,
  created_at timestamp with time zone DEFAULT now()
);


-- ==========================================
-- 10. SYSTEM TRIGGERS & PROCEDURES (AUTOMATIC LEDGER SYNC)
-- ==========================================

-- Standard updated_at timestamp refresher trigger function
CREATE OR REPLACE FUNCTION refresh_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at automatically
CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION refresh_updated_at_column();
CREATE TRIGGER trg_deposits_updated_at BEFORE UPDATE ON deposits FOR EACH ROW EXECUTE FUNCTION refresh_updated_at_column();
CREATE TRIGGER trg_withdrawals_updated_at BEFORE UPDATE ON withdrawals FOR EACH ROW EXECUTE FUNCTION refresh_updated_at_column();
CREATE TRIGGER trg_support_conversations_updated_at BEFORE UPDATE ON support_conversations FOR EACH ROW EXECUTE FUNCTION refresh_updated_at_column();
CREATE TRIGGER trg_ai_conversations_updated_at BEFORE UPDATE ON ai_conversations FOR EACH ROW EXECUTE FUNCTION refresh_updated_at_column();


-- Trigger function to synchronize the Account Balance cache based on any balance_ledger changes
CREATE OR REPLACE FUNCTION sync_balance_ledger_to_cache()
RETURNS TRIGGER AS $$
BEGIN
  -- Validate or construct user profile in account_balances cache
  INSERT INTO account_balances (user_id, balance, mined_balance, updated_at)
  VALUES (NEW.user_id, 0, 0, now())
  ON CONFLICT (user_id) DO NOTHING;

  -- Apply modifications depending on ledger event type
  IF NEW.type = 'mining_yield' THEN
    -- Mining yield increments the mined balance
    UPDATE account_balances
    SET mined_balance = mined_balance + NEW.amount,
        updated_at = now()
    WHERE user_id = NEW.user_id;
  ELSE
    -- Other balance events (deposits, withdrawals, transfers, purchases) affect the primary balance
    UPDATE account_balances
    SET balance = balance + NEW.amount,
        updated_at = now()
    WHERE user_id = NEW.user_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sync_balance_ledger_to_cache
AFTER INSERT ON balance_ledger
FOR EACH ROW
EXECUTE FUNCTION sync_balance_ledger_to_cache();


-- ==========================================
-- 11. FINANCIAL SECURITY PL/PGSQL TRANSACTION FUNCTIONS
-- ==========================================

-- Acreditar Saldo de un Usuario
CREATE OR REPLACE FUNCTION credit_user_balance(
  p_user_id text,
  p_amount numeric,
  p_type text,
  p_reference_id text,
  p_description text
)
RETURNS void AS $$
BEGIN
  -- Strict positive parameter check
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'El monto a acreditar debe ser mayor que cero.';
  END IF;

  -- Insert ledger audit entry
  INSERT INTO balance_ledger (user_id, amount, type, reference_id, description, created_at)
  VALUES (p_user_id, p_amount, p_type, p_reference_id, p_description, now());
END;
$$ LANGUAGE plpgsql;


-- Debitar Saldo de un Usuario (With strict negative check)
CREATE OR REPLACE FUNCTION debit_user_balance(
  p_user_id text,
  p_amount numeric,
  p_type text,
  p_reference_id text,
  p_description text
)
RETURNS void AS $$
DECLARE
  v_current_balance numeric;
BEGIN
  -- Strict positive parameter check
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'El monto a debitar debe ser mayor que cero.';
  END IF;

  -- Force row locking on cached balance to prevent race conditions / double debits
  SELECT COALESCE(balance, 0) INTO v_current_balance
  FROM account_balances
  WHERE user_id = p_user_id
  FOR UPDATE;

  -- Ensure user exists in cache
  IF v_current_balance IS NULL THEN
    v_current_balance := 0;
  END IF;

  -- Check for sufficient funds
  IF v_current_balance < p_amount THEN
    RAISE EXCEPTION 'Fondos insuficientes. Intento de débito: %, Saldo disponible: %', p_amount, v_current_balance;
  END IF;

  -- Insert ledger entry as a negative adjustment
  INSERT INTO balance_ledger (user_id, amount, type, reference_id, description, created_at)
  VALUES (p_user_id, -p_amount, p_type, p_reference_id, p_description, now());
END;
$$ LANGUAGE plpgsql;


-- Transferencia P2P Segura con bloqueos transaccionales y auditoría
CREATE OR REPLACE FUNCTION transfer_user_balance_p2p(
  p_sender_id text,
  p_receiver_id text,
  p_amount numeric,
  p_reference_id text
)
RETURNS void AS $$
DECLARE
  v_sender_balance numeric;
  v_transfer_desc_sender text;
  v_transfer_desc_receiver text;
BEGIN
  -- Check positive amounts and non-self transfer
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'El monto de transferencia debe ser mayor que cero.';
  END IF;
  IF p_sender_id = p_receiver_id THEN
    RAISE EXCEPTION 'No se permiten transferencias P2P a la misma cuenta.';
  END IF;

  -- Consistent locking order of parent users to avoid deadlocks
  IF p_sender_id < p_receiver_id THEN
    SELECT COALESCE(balance, 0) INTO v_sender_balance FROM account_balances WHERE user_id = p_sender_id FOR UPDATE;
    PERFORM balance FROM account_balances WHERE user_id = p_receiver_id FOR UPDATE;
  ELSE
    PERFORM balance FROM account_balances WHERE user_id = p_receiver_id FOR UPDATE;
    SELECT COALESCE(balance, 0) INTO v_sender_balance FROM account_balances WHERE user_id = p_sender_id FOR UPDATE;
  END IF;

  -- Double check sender balance
  IF v_sender_balance < p_amount THEN
    RAISE EXCEPTION 'Fondos insuficientes para transferencia P2P. Intento de envío: %, Saldo disponible: %', p_amount, v_sender_balance;
  END IF;

  -- Construct audit messages
  v_transfer_desc_sender := 'Transferencia P2P enviada al Socio ID: ' || p_receiver_id;
  v_transfer_desc_receiver := 'Transferencia P2P recibida del Socio ID: ' || p_sender_id;

  -- Register debit for sender in ledger
  INSERT INTO balance_ledger (user_id, amount, type, reference_id, description, created_at)
  VALUES (p_sender_id, -p_amount, 'transfer_p2p_send', p_reference_id, v_transfer_desc_sender, now());

  -- Register credit for receiver in ledger
  INSERT INTO balance_ledger (user_id, amount, type, reference_id, description, created_at)
  VALUES (p_receiver_id, p_amount, 'transfer_p2p_receive', p_reference_id, v_transfer_desc_receiver, now());
END;
$$ LANGUAGE plpgsql;


-- Registro de Recompensas de Minería (Mined Balance)
CREATE OR REPLACE FUNCTION credit_mining_yield(
  p_user_id text,
  p_amount numeric,
  p_reference_id text,
  p_description text
)
RETURNS void AS $$
BEGIN
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'La recompensa de minería debe ser mayor que cero.';
  END IF;

  -- Register as type 'mining_yield' in ledger (triggers update of mined_balance)
  INSERT INTO balance_ledger (user_id, amount, type, reference_id, description, created_at)
  VALUES (p_user_id, p_amount, 'mining_yield', p_reference_id, p_description, now());
END;
$$ LANGUAGE plpgsql;


-- ==========================================
-- 12. AUTOMATIC POST-TRANSACTION LEDGER INTEGRATION TRIGGERS
-- ==========================================

-- Trigger for Approved Deposits
CREATE OR REPLACE FUNCTION process_deposit_approval_ledger()
RETURNS TRIGGER AS $$
BEGIN
  -- Run ONLY when a deposit transition is made from pending -> approved
  IF NEW.status = 'approved' AND OLD.status = 'pending' THEN
    PERFORM credit_user_balance(
      NEW.user_id,
      NEW.amount,
      'deposit',
      NEW.id::text,
      'Depósito TRC-20 aprobado exitosamente. Hash de TRX: ' || NEW.tx_id
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_process_deposit_approval_ledger
AFTER UPDATE ON deposits
FOR EACH ROW
EXECUTE FUNCTION process_deposit_approval_ledger();


-- Trigger for Withdrawals (debit balance when approved or moved to auditing)
CREATE OR REPLACE FUNCTION process_withdrawal_audit_ledger()
RETURNS TRIGGER AS $$
BEGIN
  -- Debit balance immediately when withdrawal enters 'auditing' or 'approved' state from pending,
  -- ensuring funds are locked and unavailable for secondary usage.
  IF (NEW.status = 'auditing' OR NEW.status = 'approved') AND OLD.status = 'pending' THEN
    PERFORM debit_user_balance(
      NEW.user_id,
      NEW.amount,
      'withdrawal',
      NEW.id::text,
      'Retiro USDT TRC-20 registrado. En espera de aprobación criptográfica.'
    );
  -- Refund if rejected
  ELSIF NEW.status = 'rejected' AND (OLD.status = 'auditing' OR OLD.status = 'approved') THEN
    PERFORM credit_user_balance(
      NEW.user_id,
      NEW.amount,
      'deposit', -- Refund counts as positive credit adjustment
      NEW.id::text,
      'Reembolso de retiro rechazado por administración.'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_process_withdrawal_audit_ledger
AFTER UPDATE ON withdrawals
FOR EACH ROW
EXECUTE FUNCTION process_withdrawal_audit_ledger();


-- ==========================================
-- 13. CACHE RECONSTRUCTION & COMPLIANCE
-- ==========================================

-- Rebuild the complete account_balances table from scratch using ledger records
CREATE OR REPLACE FUNCTION rebuild_account_balances()
RETURNS void AS $$
BEGIN
  -- Exclusively lock tables during this critical forensic operation
  LOCK TABLE balance_ledger IN SHARE MODE;
  LOCK TABLE account_balances IN EXCLUSIVE MODE;

  -- Clear previous cache
  DELETE FROM account_balances;

  -- Aggregate ledger records and feed cache
  INSERT INTO account_balances (user_id, balance, mined_balance, updated_at)
  SELECT 
    user_id,
    COALESCE(SUM(CASE WHEN type <> 'mining_yield' THEN amount ELSE 0 END), 0) AS balance,
    COALESCE(SUM(CASE WHEN type = 'mining_yield' THEN amount ELSE 0 END), 0) AS mined_balance,
    now() as updated_at
  FROM balance_ledger
  GROUP BY user_id
  ON CONFLICT (user_id) DO UPDATE
  SET balance = EXCLUDED.balance,
      mined_balance = EXCLUDED.mined_balance,
      updated_at = now();
END;
$$ LANGUAGE plpgsql;


-- ==========================================
-- 14. PERFORMANCE OPTIMIZED INDEXES
-- ==========================================

-- Index for users (highly requested for quick lookup)
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Indexes for Ledger Auditing and aggregation
CREATE INDEX IF NOT EXISTS idx_ledger_user_id ON balance_ledger(user_id);
CREATE INDEX IF NOT EXISTS idx_ledger_type_user ON balance_ledger(user_id, type);
CREATE INDEX IF NOT EXISTS idx_ledger_created_at ON balance_ledger(created_at DESC);

-- Cache Table optimization
CREATE INDEX IF NOT EXISTS idx_balances_updated ON account_balances(updated_at DESC);

-- Transaction Queue optimization
CREATE INDEX IF NOT EXISTS idx_deposits_user_status ON deposits(user_id, status);
CREATE INDEX IF NOT EXISTS idx_deposits_tx_id ON deposits(tx_id);
CREATE INDEX IF NOT EXISTS idx_withdrawals_user_status ON withdrawals(user_id, status);
CREATE INDEX IF NOT EXISTS idx_transfers_sender_receiver ON transfers_p2p(sender_id, receiver_id);

-- Chat and Ticketing index optimizations
CREATE INDEX IF NOT EXISTS idx_support_conv_user ON support_conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_support_messages_conv ON support_messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_ai_conv_user ON ai_conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_messages_conv ON ai_messages(conversation_id);


-- ==========================================
-- 15. ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

-- Enable Row Level Security across all secure tables
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE account_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE balance_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE mining_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE active_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE deposits ENABLE ROW LEVEL SECURITY;
ALTER TABLE withdrawals ENABLE ROW LEVEL SECURITY;
ALTER TABLE transfers_p2p ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_feedback ENABLE ROW LEVEL SECURITY;

-- ----------------------------
-- System Settings Policies
-- ----------------------------
CREATE POLICY "Public system settings reading" ON system_settings FOR SELECT USING (true);
CREATE POLICY "Admins full settings control" ON system_settings FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid()::text AND users.role IN ('admin', 'super_admin'))
);

-- ----------------------------
-- Users & Roles Policies
-- ----------------------------
CREATE POLICY "Allow public select for self profile" ON users FOR SELECT USING (id = auth.uid()::text);
CREATE POLICY "Allow user registration insert" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow self update profile" ON users FOR UPDATE USING (id = auth.uid()::text);
CREATE POLICY "Admins full users access" ON users FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid()::text AND users.role IN ('admin', 'super_admin'))
);

-- ----------------------------
-- Codes Policies
-- ----------------------------
CREATE POLICY "Read active codes during signup" ON codes FOR SELECT USING (status = 'active');
CREATE POLICY "Full code management for admins" ON codes FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid()::text AND users.role IN ('admin', 'super_admin'))
);

-- ----------------------------
-- Cached Balance Policies
-- ----------------------------
CREATE POLICY "Users can only read their cached balance" ON account_balances FOR SELECT USING (user_id = auth.uid()::text);
CREATE POLICY "System/Admins can update balance" ON account_balances FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid()::text AND users.role IN ('finance', 'admin', 'super_admin'))
);

-- ----------------------------
-- Ledger Auditing Policies
-- ----------------------------
CREATE POLICY "Users can only read their ledger events" ON balance_ledger FOR SELECT USING (user_id = auth.uid()::text);
CREATE POLICY "Only finance and admins can insert ledger rows" ON balance_ledger FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid()::text AND users.role IN ('finance', 'admin', 'super_admin'))
);

-- ----------------------------
-- Contracts & Nodes Policies
-- ----------------------------
CREATE POLICY "View active nodes catalog" ON mining_nodes FOR SELECT USING (active = true);
CREATE POLICY "Full catalog control for admins" ON mining_nodes FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid()::text AND users.role IN ('admin', 'super_admin'))
);

CREATE POLICY "Users can only view their contracts" ON active_contracts FOR SELECT USING (user_id = auth.uid()::text);
CREATE POLICY "System can register user contracts" ON active_contracts FOR ALL USING (true);

-- ----------------------------
-- Deposit Policies
-- ----------------------------
CREATE POLICY "Users can insert deposits" ON deposits FOR INSERT WITH CHECK (user_id = auth.uid()::text);
CREATE POLICY "Users can view their deposits" ON deposits FOR SELECT USING (user_id = auth.uid()::text);
CREATE POLICY "Admins/Finance manage deposits" ON deposits FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid()::text AND users.role IN ('finance', 'admin', 'super_admin'))
);

-- ----------------------------
-- Withdrawal Policies
-- ----------------------------
CREATE POLICY "Users can request withdrawals" ON withdrawals FOR INSERT WITH CHECK (user_id = auth.uid()::text);
CREATE POLICY "Users can view their withdrawals" ON withdrawals FOR SELECT USING (user_id = auth.uid()::text);
CREATE POLICY "Admins/Finance manage withdrawals" ON withdrawals FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid()::text AND users.role IN ('finance', 'admin', 'super_admin'))
);

-- ----------------------------
-- P2P Transfer Policies
-- ----------------------------
CREATE POLICY "Sender or receiver can view transfer" ON transfers_p2p FOR SELECT USING (sender_id = auth.uid()::text OR receiver_id = auth.uid()::text);
CREATE POLICY "Sender can initiate transfer" ON transfers_p2p FOR INSERT WITH CHECK (sender_id = auth.uid()::text);

-- ----------------------------
-- Announcements & Notifications
-- ----------------------------
CREATE POLICY "View announcements" ON announcements FOR SELECT USING (active = true);
CREATE POLICY "Manage announcements (Admins)" ON announcements FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid()::text AND users.role IN ('admin', 'super_admin'))
);

CREATE POLICY "Users view self notifications" ON notifications FOR SELECT USING (user_id = auth.uid()::text);
CREATE POLICY "Users mark notifications as read" ON notifications FOR UPDATE USING (user_id = auth.uid()::text);

-- ----------------------------
-- Ticketing Policies
-- ----------------------------
CREATE POLICY "Users access self conversations" ON support_conversations FOR SELECT USING (user_id = auth.uid()::text);
CREATE POLICY "Users create conversations" ON support_conversations FOR INSERT WITH CHECK (user_id = auth.uid()::text);
CREATE POLICY "Support staff view conversations" ON support_conversations FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid()::text AND users.role IN ('support', 'admin', 'super_admin'))
);
CREATE POLICY "Support staff update conversations" ON support_conversations FOR UPDATE USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid()::text AND users.role IN ('support', 'admin', 'super_admin'))
);

CREATE POLICY "View support messages in conversation" ON support_messages FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM support_conversations 
    WHERE support_conversations.id = support_messages.conversation_id 
    AND (support_conversations.user_id = auth.uid()::text OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid()::text AND users.role IN ('support', 'admin', 'super_admin')))
  )
);
CREATE POLICY "Insert support messages" ON support_messages FOR INSERT WITH CHECK (sender_id = auth.uid()::text);

-- ----------------------------
-- Aura AI Policies
-- ----------------------------
CREATE POLICY "Users read self AI chats" ON ai_conversations FOR SELECT USING (user_id = auth.uid()::text);
CREATE POLICY "Users create AI chats" ON ai_conversations FOR INSERT WITH CHECK (user_id = auth.uid()::text);
CREATE POLICY "Users read self AI messages" ON ai_messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM ai_conversations WHERE ai_conversations.id = ai_messages.conversation_id AND ai_conversations.user_id = auth.uid()::text)
);
CREATE POLICY "Users insert AI messages" ON ai_messages FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM ai_conversations WHERE ai_conversations.id = ai_messages.conversation_id AND ai_conversations.user_id = auth.uid()::text)
);
CREATE POLICY "Users manage feedback" ON ai_feedback FOR ALL USING (user_id = auth.uid()::text);

-- ========================================================================
-- ⚡ SCHEMA CREATION COMPLETED SUCCESSFULLY. READY TO BE DEPLOYED! ⚡
-- ========================================================================
