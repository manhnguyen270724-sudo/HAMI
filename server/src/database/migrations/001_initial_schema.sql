-- ==============================================================================
-- HAMI PostgreSQL 16 Initial Database Schema Migration (001_initial_schema.sql)
-- Reference: docs/03-database-schema.md & docs/02-rbac-permission-matrix.md
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. MODULE 1: Users, Auth & Onboarding
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone VARCHAR(20) UNIQUE NULL,
    email VARCHAR(255) UNIQUE NULL,
    full_name VARCHAR(100) NOT NULL,
    avatar_url VARCHAR(500) NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'deleted')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_identities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    provider VARCHAR(50) NOT NULL CHECK (provider IN ('google', 'apple', 'phone_otp')),
    provider_user_id VARCHAR(255) NOT NULL,
    metadata JSONB NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_provider_uid UNIQUE (provider, provider_user_id)
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    device_info VARCHAR(255) NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    is_revoked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------------------------
-- 2. MODULE 2: Household & Multi-Tenant Management
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS households (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    address VARCHAR(255) NULL,
    housing_type VARCHAR(50) NOT NULL DEFAULT 'apartment' CHECK (housing_type IN ('apartment', 'townhouse', 'villa', 'other')),
    areas JSONB NOT NULL DEFAULT '["Bếp", "Phòng khách", "Phòng tắm", "Kho"]'::jsonb,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS household_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'finance', 'member')),
    nickname VARCHAR(50) NULL,
    color VARCHAR(20) NOT NULL DEFAULT '#3B82F6',
    status VARCHAR(30) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended_plan_limit', 'left')),
    joined_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_household_user UNIQUE (household_id, user_id)
);

CREATE TABLE IF NOT EXISTS household_invitations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    invite_code VARCHAR(16) NOT NULL UNIQUE,
    assigned_role VARCHAR(20) NOT NULL DEFAULT 'member' CHECK (assigned_role IN ('owner', 'finance', 'member')),
    created_by UUID NOT NULL REFERENCES users(id),
    expires_at TIMESTAMPTZ NOT NULL,
    max_uses INT NOT NULL DEFAULT 1,
    used_count INT NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired', 'revoked')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS household_privacy_settings (
    household_id UUID PRIMARY KEY REFERENCES households(id) ON DELETE CASCADE,
    owner_view_all BOOLEAN NOT NULL DEFAULT TRUE,
    member_view_detailed_expense BOOLEAN NOT NULL DEFAULT FALSE,
    use_receipts_for_recommendations BOOLEAN NOT NULL DEFAULT TRUE,
    updated_by UUID NOT NULL REFERENCES users(id),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS household_learned_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    category VARCHAR(50) NOT NULL CHECK (category IN ('shopping', 'brand', 'dietary', 'budget', 'schedule')),
    content TEXT NOT NULL,
    confidence NUMERIC(3, 2) NOT NULL DEFAULT 0.85,
    source_ref VARCHAR(255) NULL,
    is_confirmed BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------------------------
-- 3. MODULE 3: Inventory & Multi-Modal Ingestion
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS inventory_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NULL REFERENCES households(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    icon VARCHAR(50) NOT NULL DEFAULT 'package',
    display_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS inventory_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES inventory_categories(id),
    name VARCHAR(150) NOT NULL,
    barcode VARCHAR(100) NULL,
    location VARCHAR(100) NOT NULL DEFAULT 'Bếp',
    current_quantity NUMERIC(10, 2) NOT NULL DEFAULT 1.0 CHECK (current_quantity >= 0),
    unit VARCHAR(30) NOT NULL DEFAULT 'cái',
    min_threshold NUMERIC(10, 2) NOT NULL DEFAULT 1.0 CHECK (min_threshold >= 0),
    unit_price BIGINT NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
    expiry_date DATE NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'good' CHECK (status IN ('good', 'low', 'expiring_soon', 'expired')),
    last_restocked_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS receipt_scans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    scanned_by UUID NOT NULL REFERENCES users(id),
    image_url VARCHAR(500) NULL,
    merchant_name VARCHAR(150) NULL,
    invoice_date DATE NULL,
    total_amount BIGINT NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
    ocr_raw_data JSONB NULL DEFAULT '{}'::jsonb,
    status VARCHAR(20) NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    sync_to_finance BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS receipt_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    receipt_id UUID NOT NULL REFERENCES receipt_scans(id) ON DELETE CASCADE,
    item_name VARCHAR(150) NOT NULL,
    quantity NUMERIC(10, 2) NOT NULL DEFAULT 1.0 CHECK (quantity > 0),
    unit_price BIGINT NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
    total_price BIGINT NOT NULL DEFAULT 0 CHECK (total_price >= 0),
    inventory_item_id UUID NULL REFERENCES inventory_items(id) ON DELETE SET NULL,
    confidence NUMERIC(3, 2) NOT NULL DEFAULT 0.90
);

-- ------------------------------------------------------------------------------
-- 4. MODULE 4: Asset & Family Vehicle Management
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    model_number VARCHAR(100) NULL,
    serial_number VARCHAR(100) NULL,
    location VARCHAR(100) NOT NULL DEFAULT 'Phòng khách',
    purchase_date DATE NULL,
    purchase_price BIGINT NOT NULL DEFAULT 0 CHECK (purchase_price >= 0),
    warranty_expiry DATE NULL,
    image_url VARCHAR(500) NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'good' CHECK (status IN ('good', 'maintenance_due', 'repairing', 'broken')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS asset_maintenance_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    task_name VARCHAR(150) NOT NULL,
    interval_days INT NOT NULL CHECK (interval_days > 0),
    next_due_date DATE NOT NULL,
    estimated_cost BIGINT NOT NULL DEFAULT 0 CHECK (estimated_cost >= 0),
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    license_plate VARCHAR(30) NOT NULL,
    vehicle_type VARCHAR(20) NOT NULL CHECK (vehicle_type IN ('car', 'motorcycle')),
    current_odometer INT NOT NULL DEFAULT 0 CHECK (current_odometer >= 0),
    next_maintenance_km INT NOT NULL DEFAULT 5000 CHECK (next_maintenance_km >= 0),
    registration_expiry DATE NULL,
    insurance_expiry DATE NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicle_fuel_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    logged_by UUID NOT NULL REFERENCES users(id),
    odometer INT NOT NULL CHECK (odometer >= 0),
    cost BIGINT NOT NULL CHECK (cost >= 0),
    volume_liters NUMERIC(6, 2) NULL,
    log_date DATE NOT NULL DEFAULT CURRENT_DATE,
    sync_to_finance BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS repair_replace_evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    years_used NUMERIC(4, 1) NOT NULL CHECK (years_used >= 0),
    estimated_repair_cost BIGINT NOT NULL CHECK (estimated_repair_cost >= 0),
    new_replacement_cost BIGINT NOT NULL CHECK (new_replacement_cost >= 0),
    power_excess_percent NUMERIC(5, 2) NOT NULL DEFAULT 0.0,
    recommendation VARCHAR(20) NOT NULL CHECK (recommendation IN ('repair', 'replace')),
    confidence NUMERIC(3, 2) NOT NULL DEFAULT 0.85,
    analysis_summary TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------------------------
-- 5. MODULE 5: Ask HAMI & Autonomous Agent Pipeline
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS advice_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_type VARCHAR(30) NOT NULL CHECK (session_type IN ('chat', 'purchase_advice', 'voice')),
    title VARCHAR(200) NOT NULL DEFAULT 'Trò chuyện cùng HAMI',
    item_name VARCHAR(150) NULL,
    item_price BIGINT NULL CHECK (item_price >= 0),
    urgency_level VARCHAR(30) NULL,
    recommendation VARCHAR(50) NULL,
    confidence NUMERIC(3, 2) NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS advice_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES advice_sessions(id) ON DELETE CASCADE,
    sender_type VARCHAR(20) NOT NULL CHECK (sender_type IN ('user', 'hami', 'system')),
    content TEXT NOT NULL,
    audio_url VARCHAR(500) NULL,
    metadata JSONB NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS action_approvals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES advice_sessions(id) ON DELETE CASCADE,
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    action_type VARCHAR(100) NOT NULL,
    action_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    proposed_by UUID NOT NULL REFERENCES users(id),
    approved_by UUID NULL REFERENCES users(id),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    approved_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------------------------
-- 6. MODULE 6: Family Finance & Predictive Analytics
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS finance_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    account_name VARCHAR(100) NOT NULL,
    account_type VARCHAR(30) NOT NULL CHECK (account_type IN ('bank', 'e_wallet', 'cash', 'shared_fund')),
    actual_balance BIGINT NOT NULL DEFAULT 0,
    available_balance BIGINT NOT NULL DEFAULT 0,
    currency VARCHAR(10) NOT NULL DEFAULT 'VND',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS spending_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NULL REFERENCES households(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    icon VARCHAR(50) NOT NULL DEFAULT 'tag',
    color VARCHAR(20) NOT NULL DEFAULT '#10B981',
    monthly_budget BIGINT NOT NULL DEFAULT 0 CHECK (monthly_budget >= 0)
);

CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES finance_accounts(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES spending_categories(id),
    created_by UUID NOT NULL REFERENCES users(id),
    type VARCHAR(20) NOT NULL CHECK (type IN ('expense', 'income', 'transfer')),
    title VARCHAR(200) NOT NULL,
    amount BIGINT NOT NULL CHECK (amount >= 0),
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status VARCHAR(20) NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'pending', 'recurring')),
    note TEXT NULL,
    receipt_id UUID NULL REFERENCES receipt_scans(id) ON DELETE SET NULL,
    vehicle_fuel_log_id UUID NULL REFERENCES vehicle_fuel_logs(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS monthly_forecasts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    month_year VARCHAR(7) NOT NULL, -- YYYY-MM
    baseline_predicted_amount BIGINT NOT NULL CHECK (baseline_predicted_amount >= 0),
    buffer_amount BIGINT NOT NULL DEFAULT 0 CHECK (buffer_amount >= 0),
    total_forecast BIGINT NOT NULL CHECK (total_forecast >= 0),
    historical_average BIGINT NOT NULL CHECK (historical_average >= 0),
    category_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_household_forecast_month UNIQUE (household_id, month_year)
);

CREATE TABLE IF NOT EXISTS anomaly_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    alert_type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    detected_amount BIGINT NOT NULL CHECK (detected_amount >= 0),
    category_id UUID NULL REFERENCES spending_categories(id) ON DELETE SET NULL,
    is_resolved BOOLEAN NOT NULL DEFAULT FALSE,
    user_action_taken VARCHAR(100) NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS special_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    allocated_budget BIGINT NOT NULL DEFAULT 0 CHECK (allocated_budget >= 0),
    actual_spent BIGINT NOT NULL DEFAULT 0 CHECK (actual_spent >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS savings_scenarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    cut_category_id UUID NOT NULL REFERENCES spending_categories(id),
    cut_percentage NUMERIC(5, 2) NOT NULL CHECK (cut_percentage >= 0 AND cut_percentage <= 100),
    monthly_saving_amount BIGINT NOT NULL CHECK (monthly_saving_amount >= 0),
    target_goal_id UUID NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------------------------
-- 7. MODULE 7: Goals & Behavioral Motivation
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS shared_goals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    target_amount BIGINT NOT NULL CHECK (target_amount > 0),
    current_amount BIGINT NOT NULL DEFAULT 0 CHECK (current_amount >= 0),
    deadline DATE NOT NULL,
    icon VARCHAR(50) NOT NULL DEFAULT 'target',
    status VARCHAR(20) NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'achieved', 'cancelled')),
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS goal_contributions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    goal_id UUID NOT NULL REFERENCES shared_goals(id) ON DELETE CASCADE,
    member_user_id UUID NOT NULL REFERENCES users(id),
    amount BIGINT NOT NULL CHECK (amount > 0),
    note VARCHAR(255) NULL,
    contributed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS advice_impact_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    month_year VARCHAR(7) NOT NULL, -- YYYY-MM
    unplanned_spend_reduced_pct NUMERIC(5, 2) NOT NULL DEFAULT 0.0,
    total_money_saved BIGINT NOT NULL DEFAULT 0 CHECK (total_money_saved >= 0),
    waste_reduced_kg NUMERIC(6, 2) NOT NULL DEFAULT 0.0,
    calculated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_household_impact_month UNIQUE (household_id, month_year)
);

-- ------------------------------------------------------------------------------
-- 8. MODULE 8: Notifications & Quiet Hours
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    recipient_user_id UUID NULL REFERENCES users(id) ON DELETE CASCADE,
    category VARCHAR(30) NOT NULL CHECK (category IN ('inventory', 'finance', 'asset', 'system')),
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    body TEXT NOT NULL,
    action_route VARCHAR(200) NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_notification_settings (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    notify_inventory_expiry BOOLEAN NOT NULL DEFAULT TRUE,
    notify_inventory_low BOOLEAN NOT NULL DEFAULT TRUE,
    notify_finance_overspending BOOLEAN NOT NULL DEFAULT TRUE,
    notify_asset_maintenance BOOLEAN NOT NULL DEFAULT TRUE,
    notify_daily_morning BOOLEAN NOT NULL DEFAULT TRUE,
    quiet_hours_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    quiet_start VARCHAR(5) NOT NULL DEFAULT '22:00',
    quiet_end VARCHAR(5) NOT NULL DEFAULT '07:00',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------------------------
-- 9. MODULE 9: Subscription & Entitlement Management
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    household_id UUID NULL REFERENCES households(id) ON DELETE SET NULL,
    plan_tier VARCHAR(20) NOT NULL DEFAULT 'free' CHECK (plan_tier IN ('free', 'pro', 'family')),
    billing_cycle VARCHAR(20) NOT NULL DEFAULT 'monthly' CHECK (billing_cycle IN ('monthly', 'yearly')),
    price_paid BIGINT NOT NULL DEFAULT 0 CHECK (price_paid >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired')),
    start_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    current_period_end TIMESTAMPTZ NOT NULL,
    auto_renew BOOLEAN NOT NULL DEFAULT TRUE,
    external_store VARCHAR(50) NULL CHECK (external_store IN ('apple_app_store', 'google_play', 'vnpay', 'zalopay', 'stripe', 'momo')),
    external_transaction_id VARCHAR(255) NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS subscription_invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
    invoice_number VARCHAR(100) NOT NULL UNIQUE,
    amount BIGINT NOT NULL CHECK (amount >= 0),
    payment_status VARCHAR(20) NOT NULL DEFAULT 'paid' CHECK (payment_status IN ('paid', 'refunded', 'failed')),
    payment_method VARCHAR(50) NOT NULL DEFAULT 'app_store',
    paid_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------------------------
-- INDEXES & PERFORMANCE OPTIMIZATION
-- ------------------------------------------------------------------------------

-- Foreign key & scoping index
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_household_members_hh ON household_members(household_id);
CREATE INDEX IF NOT EXISTS idx_household_members_user ON household_members(user_id);
CREATE INDEX IF NOT EXISTS idx_inventory_items_hh ON inventory_items(household_id);
CREATE INDEX IF NOT EXISTS idx_inventory_items_status ON inventory_items(household_id, status);
CREATE INDEX IF NOT EXISTS idx_receipt_scans_hh ON receipt_scans(household_id);
CREATE INDEX IF NOT EXISTS idx_assets_hh ON assets(household_id);
CREATE INDEX IF NOT EXISTS idx_vehicles_hh ON vehicles(household_id);
CREATE INDEX IF NOT EXISTS idx_transactions_hh_date ON transactions(household_id, transaction_date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(household_id, category_id);
CREATE INDEX IF NOT EXISTS idx_advice_sessions_hh ON advice_sessions(household_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_advice_messages_session ON advice_messages(session_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_shared_goals_hh ON shared_goals(household_id);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON notifications(recipient_user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON subscriptions(user_id, status);

-- GIN Index for JSONB Search
CREATE INDEX IF NOT EXISTS idx_receipt_scans_ocr_gin ON receipt_scans USING GIN (ocr_raw_data);
CREATE INDEX IF NOT EXISTS idx_advice_messages_meta_gin ON advice_messages USING GIN (metadata);
