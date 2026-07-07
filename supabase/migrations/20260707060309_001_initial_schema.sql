/*
# LifeMatch AI - Initial Database Schema

1. New Tables
- `customers` - Stores customer personal and financial information
  - id (uuid, primary key)
  - user_id (uuid, references auth.users, owner of the record)
  - full_name, email, phone, date_of_birth, gender, city, occupation
  - annual_income, monthly_income, savings, investments, monthly_expenses, loans
  - marital_status, children_count, dependents_count
  - height, weight, smoking, alcohol, existing_diseases, existing_insurance
  - goals (jsonb array)
  - risk_appetite, budget, preferred_premium
  - created_at, updated_at

- `recommendations` - Stores AI-generated insurance recommendations
  - id (uuid, primary key)
  - customer_id (uuid, references customers)
  - user_id (uuid, references auth.users)
  - customer_summary (jsonb)
  - financial_analysis (jsonb)
  - risk_analysis (jsonb)
  - recommended_insurance (jsonb array)
  - coverage_amount (decimal)
  - estimated_premium (decimal)
  - alternative_plans (jsonb array)
  - suitability_score (decimal)
  - confidence_score (decimal)
  - ai_explanation (text)
  - important_notes (jsonb array)
  - created_at

- `reports` - Stores generated PDF reports
  - id (uuid, primary key)
  - recommendation_id (uuid, references recommendations)
  - user_id (uuid, references auth.users)
  - report_type (text)
  - file_url (text)
  - created_at

- `chat_sessions` - Stores AI chat conversations
  - id (uuid, primary key)
  - user_id (uuid, references auth.users)
  - messages (jsonb array)
  - created_at, updated_at

2. Security
- Enable RLS on all tables
- Owner-scoped CRUD policies using auth.uid()
- Customer recommendations scoped through customer ownership

3. Indexes
- Index on user_id for all tables for efficient filtering
- Index on customer_id for recommendations
- Index on created_at for sorting

4. Notes
- All user_id columns default to auth.uid() for seamless inserts
- Cascade deletes for child tables to maintain referential integrity
*/

-- Customers table
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Personal Information
  full_name text NOT NULL,
  email text,
  phone text,
  date_of_birth date,
  gender text,
  city text,
  occupation text,
  
  -- Financial Information
  annual_income decimal DEFAULT 0,
  monthly_income decimal DEFAULT 0,
  savings decimal DEFAULT 0,
  investments decimal DEFAULT 0,
  monthly_expenses decimal DEFAULT 0,
  loans decimal DEFAULT 0,
  
  -- Family Information
  marital_status text DEFAULT 'single',
  children_count integer DEFAULT 0,
  dependents_count integer DEFAULT 0,
  
  -- Health Information
  height decimal,
  weight decimal,
  smoking boolean DEFAULT false,
  alcohol boolean DEFAULT false,
  existing_diseases text DEFAULT '',
  existing_insurance text DEFAULT '',
  
  -- Goals and Risk Profile
  goals jsonb DEFAULT '[]'::jsonb,
  risk_appetite text DEFAULT 'moderate',
  budget decimal DEFAULT 0,
  preferred_premium text DEFAULT 'monthly',
  
  -- Metadata
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Recommendations table
CREATE TABLE IF NOT EXISTS recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- AI Analysis
  customer_summary jsonb DEFAULT '{}'::jsonb,
  financial_analysis jsonb DEFAULT '{}'::jsonb,
  risk_analysis jsonb DEFAULT '{}'::jsonb,
  
  -- Recommendations
  recommended_insurance jsonb DEFAULT '[]'::jsonb,
  coverage_amount decimal DEFAULT 0,
  estimated_premium decimal DEFAULT 0,
  alternative_plans jsonb DEFAULT '[]'::jsonb,
  
  -- Scores
  suitability_score decimal DEFAULT 0,
  confidence_score decimal DEFAULT 0,
  
  -- AI Output
  ai_explanation text DEFAULT '',
  important_notes jsonb DEFAULT '[]'::jsonb,
  
  created_at timestamptz DEFAULT now()
);

-- Reports table
CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recommendation_id uuid NOT NULL REFERENCES recommendations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  report_type text DEFAULT 'full',
  file_url text,
  created_at timestamptz DEFAULT now()
);

-- Chat sessions table
CREATE TABLE IF NOT EXISTS chat_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  messages jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;

-- Customers policies
DROP POLICY IF EXISTS "select_own_customers" ON customers;
CREATE POLICY "select_own_customers" ON customers FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_customers" ON customers;
CREATE POLICY "insert_own_customers" ON customers FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_customers" ON customers;
CREATE POLICY "update_own_customers" ON customers FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_customers" ON customers;
CREATE POLICY "delete_own_customers" ON customers FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Recommendations policies (owner-scoped through user_id)
DROP POLICY IF EXISTS "select_own_recommendations" ON recommendations;
CREATE POLICY "select_own_recommendations" ON recommendations FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_recommendations" ON recommendations;
CREATE POLICY "insert_own_recommendations" ON recommendations FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_recommendations" ON recommendations;
CREATE POLICY "update_own_recommendations" ON recommendations FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_recommendations" ON recommendations;
CREATE POLICY "delete_own_recommendations" ON recommendations FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Reports policies
DROP POLICY IF EXISTS "select_own_reports" ON reports;
CREATE POLICY "select_own_reports" ON reports FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_reports" ON reports;
CREATE POLICY "insert_own_reports" ON reports FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_reports" ON reports;
CREATE POLICY "update_own_reports" ON reports FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_reports" ON reports;
CREATE POLICY "delete_own_reports" ON reports FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Chat sessions policies
DROP POLICY IF EXISTS "select_own_chat_sessions" ON chat_sessions;
CREATE POLICY "select_own_chat_sessions" ON chat_sessions FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_chat_sessions" ON chat_sessions;
CREATE POLICY "insert_own_chat_sessions" ON chat_sessions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_chat_sessions" ON chat_sessions;
CREATE POLICY "update_own_chat_sessions" ON chat_sessions FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_chat_sessions" ON chat_sessions;
CREATE POLICY "delete_own_chat_sessions" ON chat_sessions FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_customers_user_id ON customers(user_id);
CREATE INDEX IF NOT EXISTS idx_customers_created_at ON customers(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_recommendations_user_id ON recommendations(user_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_customer_id ON recommendations(customer_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_created_at ON recommendations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_user_id ON reports(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_id ON chat_sessions(user_id);