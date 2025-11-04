/*
  # Phase 1: Core Authentication & RFQ System

  ## Overview
  Creates the foundational tables for user management, company profiles, RFQ (Request for Quotation) 
  management, and quote submission system for the B2B wholesale marketplace.

  ## New Tables
  
  ### 1. `users`
  Extends Supabase auth.users with additional profile information
  - `id` (uuid, primary key) - Links to auth.users
  - `email` (text) - User email address
  - `role` (text) - User role: 'buyer', 'supplier', or 'admin'
  - `company_id` (uuid) - Foreign key to companies table
  - `full_name` (text) - User's full name
  - `phone` (text) - Contact phone number
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `companies`
  Stores company/organization information for both buyers and suppliers
  - `id` (uuid, primary key)
  - `name` (text) - Company name
  - `type` (text) - 'buyer' or 'supplier'
  - `contact_email` (text) - Primary contact email
  - `phone` (text) - Company phone number
  - `address` (jsonb) - Structured address data
  - `status` (text) - 'active', 'pending', or 'suspended'
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 3. `rfqs` (Request for Quotation)
  Main table for RFQ management by buyers
  - `id` (uuid, primary key)
  - `buyer_id` (uuid) - Foreign key to users
  - `title` (text) - RFQ title
  - `description` (text) - Detailed requirements
  - `category` (text) - Product category
  - `delivery_location` (text) - Delivery address
  - `preferred_delivery_date` (date) - Target delivery date
  - `budget_range` (jsonb) - Min/max budget structure
  - `status` (text) - 'draft', 'published', or 'closed'
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 4. `rfq_items`
  Individual line items within an RFQ
  - `id` (uuid, primary key)
  - `rfq_id` (uuid) - Foreign key to rfqs
  - `product_name` (text) - Requested product name
  - `quantity` (numeric) - Requested quantity
  - `unit` (text) - Unit of measurement (kg, pcs, box, etc.)
  - `specifications` (jsonb) - Product specifications and requirements
  - `created_at` (timestamptz)

  ### 5. `quotes`
  Supplier responses to RFQs
  - `id` (uuid, primary key)
  - `rfq_id` (uuid) - Foreign key to rfqs
  - `supplier_id` (uuid) - Foreign key to users (supplier)
  - `total_amount` (numeric) - Total quote amount
  - `delivery_timeline` (text) - Proposed delivery schedule
  - `notes` (text) - Additional notes or terms
  - `status` (text) - 'pending', 'accepted', or 'rejected'
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 6. `quote_items`
  Individual line items within a quote
  - `id` (uuid, primary key)
  - `quote_id` (uuid) - Foreign key to quotes
  - `rfq_item_id` (uuid) - Links to specific RFQ item
  - `unit_price` (numeric) - Price per unit
  - `quantity` (numeric) - Quoted quantity
  - `total_price` (numeric) - Calculated total (unit_price × quantity)
  - `notes` (text) - Item-specific notes

  ## Security
  - Enable RLS on all tables
  - Users can create their own profile during registration
  - Users can read their own profile data
  - Buyers can create and manage their RFQs
  - Suppliers can view published RFQs and submit quotes
  - Users can only update their own data
  - Company admins can view their company's data

  ## Important Notes
  1. All tables use UUID primary keys for scalability
  2. JSONB fields allow flexible data structures for addresses, budgets, and specifications
  3. Status fields use text for extensibility
  4. Timestamps include timezone information
  5. Foreign key relationships ensure data integrity
  6. **CRITICAL**: Users table includes INSERT policy to allow user registration
*/

-- Users table (extends auth.users)
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  role text NOT NULL CHECK (role IN ('buyer', 'supplier', 'admin')),
  company_id uuid,
  full_name text NOT NULL DEFAULT '',
  phone text DEFAULT '',
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Companies table
CREATE TABLE IF NOT EXISTS companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('buyer', 'supplier')),
  contact_email text NOT NULL,
  phone text DEFAULT '',
  address jsonb DEFAULT '{}',
  status text DEFAULT 'active' CHECK (status IN ('active', 'pending', 'suspended')),
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Add foreign key to users after companies table is created
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'fk_users_company'
  ) THEN
    ALTER TABLE users ADD CONSTRAINT fk_users_company 
      FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL;
  END IF;
END $$;

-- RFQs table
CREATE TABLE IF NOT EXISTS rfqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT '',
  delivery_location text DEFAULT '',
  preferred_delivery_date date,
  budget_range jsonb DEFAULT '{}',
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'closed')),
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- RFQ Items table
CREATE TABLE IF NOT EXISTS rfq_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id uuid NOT NULL REFERENCES rfqs(id) ON DELETE CASCADE,
  product_name text NOT NULL,
  quantity numeric NOT NULL CHECK (quantity > 0),
  unit text NOT NULL,
  specifications jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Quotes table
CREATE TABLE IF NOT EXISTS quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id uuid NOT NULL REFERENCES rfqs(id) ON DELETE CASCADE,
  supplier_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  total_amount numeric NOT NULL CHECK (total_amount >= 0),
  delivery_timeline text DEFAULT '',
  notes text DEFAULT '',
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Quote Items table
CREATE TABLE IF NOT EXISTS quote_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id uuid NOT NULL REFERENCES quotes(id) ON DELETE CASCADE,
  rfq_item_id uuid NOT NULL REFERENCES rfq_items(id) ON DELETE CASCADE,
  unit_price numeric NOT NULL CHECK (unit_price >= 0),
  quantity numeric NOT NULL CHECK (quantity > 0),
  total_price numeric NOT NULL CHECK (total_price >= 0),
  notes text DEFAULT ''
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_users_company_id ON users(company_id);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_rfqs_buyer_id ON rfqs(buyer_id);
CREATE INDEX IF NOT EXISTS idx_rfqs_status ON rfqs(status);
CREATE INDEX IF NOT EXISTS idx_rfq_items_rfq_id ON rfq_items(rfq_id);
CREATE INDEX IF NOT EXISTS idx_quotes_rfq_id ON quotes(rfq_id);
CREATE INDEX IF NOT EXISTS idx_quotes_supplier_id ON quotes(supplier_id);
CREATE INDEX IF NOT EXISTS idx_quote_items_quote_id ON quote_items(quote_id);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE rfqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE rfq_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quote_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
-- CRITICAL: Allow users to insert their profile during registration
CREATE POLICY "Users can create own profile"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- RLS Policies for companies table
CREATE POLICY "Users can view own company"
  ON companies FOR SELECT
  TO authenticated
  USING (
    id IN (SELECT company_id FROM users WHERE id = auth.uid())
  );

CREATE POLICY "Company members can view company data"
  ON companies FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.company_id = companies.id 
      AND users.id = auth.uid()
    )
  );

-- RLS Policies for rfqs table
CREATE POLICY "Buyers can view own RFQs"
  ON rfqs FOR SELECT
  TO authenticated
  USING (buyer_id = auth.uid());

CREATE POLICY "Suppliers can view published RFQs"
  ON rfqs FOR SELECT
  TO authenticated
  USING (
    status = 'published' 
    AND EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND role = 'supplier'
    )
  );

CREATE POLICY "Buyers can create RFQs"
  ON rfqs FOR INSERT
  TO authenticated
  WITH CHECK (
    buyer_id = auth.uid() 
    AND EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND role = 'buyer'
    )
  );

CREATE POLICY "Buyers can update own RFQs"
  ON rfqs FOR UPDATE
  TO authenticated
  USING (buyer_id = auth.uid())
  WITH CHECK (buyer_id = auth.uid());

CREATE POLICY "Buyers can delete own RFQs"
  ON rfqs FOR DELETE
  TO authenticated
  USING (buyer_id = auth.uid());

-- RLS Policies for rfq_items table
CREATE POLICY "Users can view RFQ items they have access to"
  ON rfq_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM rfqs 
      WHERE rfqs.id = rfq_items.rfq_id 
      AND (
        rfqs.buyer_id = auth.uid() 
        OR (rfqs.status = 'published' AND EXISTS (
          SELECT 1 FROM users WHERE id = auth.uid() AND role = 'supplier'
        ))
      )
    )
  );

CREATE POLICY "Buyers can insert RFQ items for own RFQs"
  ON rfq_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM rfqs 
      WHERE rfqs.id = rfq_items.rfq_id 
      AND rfqs.buyer_id = auth.uid()
    )
  );

CREATE POLICY "Buyers can update RFQ items for own RFQs"
  ON rfq_items FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM rfqs 
      WHERE rfqs.id = rfq_items.rfq_id 
      AND rfqs.buyer_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM rfqs 
      WHERE rfqs.id = rfq_items.rfq_id 
      AND rfqs.buyer_id = auth.uid()
    )
  );

CREATE POLICY "Buyers can delete RFQ items for own RFQs"
  ON rfq_items FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM rfqs 
      WHERE rfqs.id = rfq_items.rfq_id 
      AND rfqs.buyer_id = auth.uid()
    )
  );

-- RLS Policies for quotes table
CREATE POLICY "Suppliers can view own quotes"
  ON quotes FOR SELECT
  TO authenticated
  USING (supplier_id = auth.uid());

CREATE POLICY "Buyers can view quotes for own RFQs"
  ON quotes FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM rfqs 
      WHERE rfqs.id = quotes.rfq_id 
      AND rfqs.buyer_id = auth.uid()
    )
  );

CREATE POLICY "Suppliers can create quotes for published RFQs"
  ON quotes FOR INSERT
  TO authenticated
  WITH CHECK (
    supplier_id = auth.uid() 
    AND EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND role = 'supplier'
    )
    AND EXISTS (
      SELECT 1 FROM rfqs 
      WHERE rfqs.id = quotes.rfq_id 
      AND rfqs.status = 'published'
    )
  );

CREATE POLICY "Suppliers can update own quotes"
  ON quotes FOR UPDATE
  TO authenticated
  USING (supplier_id = auth.uid())
  WITH CHECK (supplier_id = auth.uid());

CREATE POLICY "Buyers can update quote status for own RFQs"
  ON quotes FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM rfqs 
      WHERE rfqs.id = quotes.rfq_id 
      AND rfqs.buyer_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM rfqs 
      WHERE rfqs.id = quotes.rfq_id 
      AND rfqs.buyer_id = auth.uid()
    )
  );

-- RLS Policies for quote_items table
CREATE POLICY "Users can view quote items they have access to"
  ON quote_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM quotes 
      WHERE quotes.id = quote_items.quote_id 
      AND (
        quotes.supplier_id = auth.uid() 
        OR EXISTS (
          SELECT 1 FROM rfqs 
          WHERE rfqs.id = quotes.rfq_id 
          AND rfqs.buyer_id = auth.uid()
        )
      )
    )
  );

CREATE POLICY "Suppliers can insert quote items for own quotes"
  ON quote_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM quotes 
      WHERE quotes.id = quote_items.quote_id 
      AND quotes.supplier_id = auth.uid()
    )
  );

CREATE POLICY "Suppliers can update quote items for own quotes"
  ON quote_items FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM quotes 
      WHERE quotes.id = quote_items.quote_id 
      AND quotes.supplier_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM quotes 
      WHERE quotes.id = quote_items.quote_id 
      AND quotes.supplier_id = auth.uid()
    )
  );

CREATE POLICY "Suppliers can delete quote items for own quotes"
  ON quote_items FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM quotes 
      WHERE quotes.id = quote_items.quote_id 
      AND quotes.supplier_id = auth.uid()
    )
  );
