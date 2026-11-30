/**
 * HAMI Database Schema & Data Models (PostgreSQL 16)
 * Khớp 100% với đặc tả tại docs/03-database-schema.md
 */

export interface User {
  id: string; // UUID
  phone?: string;
  email?: string;
  full_name: string;
  avatar_url?: string;
  status: 'active' | 'suspended' | 'deleted';
  created_at: Date;
  updated_at: Date;
}

export interface UserIdentity {
  id: string;
  user_id: string;
  provider: 'google' | 'apple' | 'phone_otp';
  provider_user_id: string;
  metadata?: Record<string, any>;
  created_at: Date;
}

export interface RefreshToken {
  id: string;
  user_id: string;
  token_hash: string;
  device_info?: string;
  expires_at: Date;
  is_revoked: boolean;
  created_at: Date;
}

export interface Household {
  id: string;
  name: string;
  address?: string;
  housing_type: 'apartment' | 'townhouse' | 'villa' | 'other';
  areas: string[];
  created_by: string;
  created_at: Date;
  updated_at: Date;
}

export interface HouseholdMember {
  id: string;
  household_id: string;
  user_id: string;
  role: 'owner' | 'finance' | 'member';
  nickname?: string;
  color: string;
  status: 'active' | 'suspended_plan_limit' | 'left';
  joined_at: Date;
}

export interface HouseholdInvitation {
  id: string;
  household_id: string;
  invite_code: string;
  assigned_role: 'owner' | 'finance' | 'member';
  created_by: string;
  expires_at: Date;
  max_uses: number;
  used_count: number;
  status: 'pending' | 'accepted' | 'expired' | 'revoked';
  created_at: Date;
}

export interface HouseholdPrivacySettings {
  household_id: string;
  owner_view_all: boolean;
  member_view_detailed_expense: boolean;
  use_receipts_for_recommendations: boolean;
  updated_by: string;
  updated_at: Date;
}

export interface HouseholdLearnedData {
  id: string;
  household_id: string;
  category: 'shopping' | 'brand' | 'dietary' | 'budget' | 'schedule';
  content: string;
  confidence: number;
  source_ref?: string;
  is_confirmed: boolean;
  created_at: Date;
}

export interface InventoryCategory {
  id: string;
  household_id?: string;
  name: string;
  icon: string;
  display_order: number;
}

export interface InventoryItem {
  id: string;
  household_id: string;
  category_id: string;
  name: string;
  barcode?: string;
  location: string;
  current_quantity: number;
  unit: string;
  min_threshold: number;
  unit_price: number; // BIGINT VND
  expiry_date?: string;
  status: 'good' | 'low' | 'expiring_soon' | 'expired';
  last_restocked_at: Date;
  created_at: Date;
  updated_at: Date;
}

export interface ReceiptScan {
  id: string;
  household_id: string;
  scanned_by: string;
  image_url?: string;
  merchant_name?: string;
  invoice_date?: string;
  total_amount: number; // BIGINT VND
  ocr_raw_data?: Record<string, any>;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  sync_to_finance: boolean;
  created_at: Date;
}

export interface ReceiptItem {
  id: string;
  receipt_id: string;
  item_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  inventory_item_id?: string;
  confidence: number;
}

export interface Asset {
  id: string;
  household_id: string;
  name: string;
  category: string;
  model_number?: string;
  serial_number?: string;
  location: string;
  purchase_date?: string;
  purchase_price: number;
  warranty_expiry?: string;
  image_url?: string;
  status: 'good' | 'maintenance_due' | 'repairing' | 'broken';
  created_at: Date;
  updated_at: Date;
}

export interface AssetMaintenanceSchedule {
  id: string;
  asset_id: string;
  task_name: string;
  interval_days: number;
  next_due_date: string;
  estimated_cost: number;
  is_completed: boolean;
  created_at: Date;
}

export interface Vehicle {
  id: string;
  household_id: string;
  name: string;
  license_plate: string;
  vehicle_type: 'car' | 'motorcycle';
  current_odometer: number;
  next_maintenance_km: number;
  registration_expiry?: string;
  insurance_expiry?: string;
  created_at: Date;
  updated_at: Date;
}

export interface VehicleFuelLog {
  id: string;
  vehicle_id: string;
  logged_by: string;
  odometer: number;
  cost: number;
  volume_liters?: number;
  log_date: string;
  sync_to_finance: boolean;
  created_at: Date;
}

export interface RepairReplaceEvaluation {
  id: string;
  asset_id: string;
  years_used: number;
  estimated_repair_cost: number;
  new_replacement_cost: number;
  power_excess_percent: number;
  recommendation: 'repair' | 'replace';
  confidence: number;
  analysis_summary: string;
  created_at: Date;
}

export interface AdviceSession {
  id: string;
  household_id: string;
  user_id: string;
  session_type: 'chat' | 'purchase_advice' | 'voice';
  title: string;
  item_name?: string;
  item_price?: number;
  urgency_level?: string;
  recommendation?: string;
  confidence?: number;
  status: 'active' | 'completed' | 'cancelled';
  created_at: Date;
  updated_at: Date;
}

export interface AdviceMessage {
  id: string;
  session_id: string;
  sender_type: 'user' | 'hami' | 'system';
  content: string;
  audio_url?: string;
  metadata?: Record<string, any>;
  created_at: Date;
}

export interface ActionApproval {
  id: string;
  session_id: string;
  household_id: string;
  action_type: string;
  action_payload: Record<string, any>;
  proposed_by: string;
  approved_by?: string;
  status: 'pending' | 'approved' | 'rejected';
  approved_at?: Date;
  created_at: Date;
}

export interface FinanceAccount {
  id: string;
  household_id: string;
  account_name: string;
  account_type: 'bank' | 'e_wallet' | 'cash' | 'shared_fund';
  actual_balance: number;
  available_balance: number;
  currency: string;
  created_at: Date;
  updated_at: Date;
}

export interface SpendingCategory {
  id: string;
  household_id?: string;
  name: string;
  icon: string;
  color: string;
  monthly_budget: number;
}

export interface Transaction {
  id: string;
  household_id: string;
  account_id: string;
  category_id: string;
  created_by: string;
  type: 'expense' | 'income' | 'transfer';
  title: string;
  amount: number;
  transaction_date: string;
  status: 'completed' | 'pending' | 'recurring';
  note?: string;
  receipt_id?: string;
  vehicle_fuel_log_id?: string;
  created_at: Date;
}

export interface MonthlyForecast {
  id: string;
  household_id: string;
  month_year: string;
  baseline_predicted_amount: number;
  buffer_amount: number;
  total_forecast: number;
  historical_average: number;
  category_breakdown: Record<string, number>;
  created_at: Date;
}

export interface AnomalyAlert {
  id: string;
  household_id: string;
  alert_type: string;
  title: string;
  content: string;
  detected_amount: number;
  category_id?: string;
  is_resolved: boolean;
  user_action_taken?: string;
  created_at: Date;
}

export interface SpecialEvent {
  id: string;
  household_id: string;
  name: string;
  start_date: string;
  end_date: string;
  allocated_budget: number;
  actual_spent: number;
  created_at: Date;
}

export interface SavingsScenario {
  id: string;
  household_id: string;
  name: string;
  cut_category_id: string;
  cut_percentage: number;
  monthly_saving_amount: number;
  target_goal_id?: string;
  created_at: Date;
}

export interface SharedGoal {
  id: string;
  household_id: string;
  title: string;
  target_amount: number;
  current_amount: number;
  deadline: string;
  icon: string;
  status: 'in_progress' | 'achieved' | 'cancelled';
  created_by: string;
  created_at: Date;
  updated_at: Date;
}

export interface GoalContribution {
  id: string;
  goal_id: string;
  member_user_id: string;
  amount: number;
  note?: string;
  contributed_at: Date;
}

export interface AdviceImpactMetric {
  id: string;
  household_id: string;
  month_year: string;
  unplanned_spend_reduced_pct: number;
  total_money_saved: number;
  waste_reduced_kg: number;
  calculated_at: Date;
}

export interface Notification {
  id: string;
  household_id: string;
  recipient_user_id?: string;
  category: 'inventory' | 'finance' | 'asset' | 'system';
  type: string;
  title: string;
  body: string;
  action_route?: string;
  is_read: boolean;
  created_at: Date;
}

export interface UserNotificationSettings {
  user_id: string;
  notify_inventory_expiry: boolean;
  notify_inventory_low: boolean;
  notify_finance_overspending: boolean;
  notify_asset_maintenance: boolean;
  notify_daily_morning: boolean;
  quiet_hours_enabled: boolean;
  quiet_start: string;
  quiet_end: string;
  updated_at: Date;
}

export interface Subscription {
  id: string;
  user_id: string;
  household_id?: string;
  plan_tier: 'free' | 'pro' | 'family';
  billing_cycle: 'monthly' | 'yearly';
  price_paid: number;
  status: 'active' | 'cancelled' | 'expired';
  start_date: Date;
  current_period_end: Date;
  auto_renew: boolean;
  external_store?: string;
  external_transaction_id?: string;
  created_at: Date;
  updated_at: Date;
}

export interface SubscriptionInvoice {
  id: string;
  subscription_id: string;
  invoice_number: string;
  amount: number;
  payment_status: 'paid' | 'refunded' | 'failed';
  payment_method: string;
  paid_at: Date;
}
