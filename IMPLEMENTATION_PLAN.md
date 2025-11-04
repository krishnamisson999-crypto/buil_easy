# B2B Wholesale Marketplace - Implementation Plan

## Project Overview
A comprehensive B2B wholesale marketplace connecting buyers with suppliers, featuring RFQ management, supplier onboarding, catalog management, order processing, and delivery tracking.

## Tech Stack
- **Frontend**: React + TypeScript + Vite + TailwindCSS
- **Backend**: Supabase (PostgreSQL + Auth + Edge Functions)
- **Icons**: Lucide React
- **State Management**: React Context API
- **Routing**: React Router (to be added)

---

## Phase 1: Core Auth & RFQ MVP (Weeks 1-3)

### 1.1 Authentication System
- **User Types**: Buyer, Supplier, Admin
- **Features**:
  - Email/password authentication via Supabase Auth
  - Role-based access control (RBAC)
  - User profile management
  - Company profile creation

### 1.2 Database Schema (Phase 1)
```sql
-- Users table (extends Supabase auth.users)
users (
  id uuid PRIMARY KEY,
  email text,
  role text, -- 'buyer', 'supplier', 'admin'
  company_id uuid,
  created_at timestamptz
)

-- Companies
companies (
  id uuid PRIMARY KEY,
  name text,
  type text, -- 'buyer', 'supplier'
  contact_email text,
  phone text,
  address jsonb,
  status text, -- 'active', 'pending', 'suspended'
  created_at timestamptz
)

-- RFQs (Request for Quotation)
rfqs (
  id uuid PRIMARY KEY,
  buyer_id uuid,
  title text,
  description text,
  category text,
  delivery_location text,
  preferred_delivery_date date,
  budget_range jsonb,
  status text, -- 'draft', 'published', 'closed'
  created_at timestamptz
)

-- RFQ Items
rfq_items (
  id uuid PRIMARY KEY,
  rfq_id uuid,
  product_name text,
  quantity numeric,
  unit text,
  specifications jsonb,
  created_at timestamptz
)

-- Quotes
quotes (
  id uuid PRIMARY KEY,
  rfq_id uuid,
  supplier_id uuid,
  total_amount numeric,
  delivery_timeline text,
  notes text,
  status text, -- 'pending', 'accepted', 'rejected'
  created_at timestamptz
)

-- Quote Items
quote_items (
  id uuid PRIMARY KEY,
  quote_id uuid,
  rfq_item_id uuid,
  unit_price numeric,
  quantity numeric,
  total_price numeric,
  notes text
)
```

### 1.3 Key Features
1. **Buyer Flow**:
   - Create and manage RFQs
   - Add multiple items to RFQ
   - Publish RFQ to suppliers
   - Review incoming quotes
   - Accept/reject quotes

2. **Supplier Flow**:
   - Browse published RFQs
   - Submit quotes with pricing
   - Track quote status
   - Update quotes (if allowed)

3. **UI Components**:
   - Login/Signup forms
   - Dashboard (role-specific)
   - RFQ creation form (multi-step)
   - RFQ listing (with filters)
   - Quote submission form
   - Quote comparison view

---

## Phase 2: Supplier Onboarding & KYC (Weeks 4-5)

### 2.1 Supplier Registration & Verification
- Multi-step onboarding form
- Document upload (business license, tax certificates)
- Bank account verification
- Admin review workflow

### 2.2 Database Schema (Phase 2)
```sql
-- Supplier Profiles
supplier_profiles (
  id uuid PRIMARY KEY,
  company_id uuid,
  business_license text,
  tax_id text,
  categories text[],
  certifications text[],
  years_in_business integer,
  verification_status text, -- 'pending', 'verified', 'rejected'
  kyc_documents jsonb,
  created_at timestamptz
)

-- KYC Documents
kyc_documents (
  id uuid PRIMARY KEY,
  supplier_id uuid,
  document_type text, -- 'license', 'tax_cert', 'bank_proof'
  file_url text,
  status text, -- 'pending', 'approved', 'rejected'
  reviewed_by uuid,
  reviewed_at timestamptz,
  notes text
)

-- Supplier Bank Accounts
supplier_bank_accounts (
  id uuid PRIMARY KEY,
  supplier_id uuid,
  bank_name text,
  account_number text, -- encrypted
  routing_number text,
  account_holder_name text,
  is_verified boolean,
  verified_at timestamptz
)
```

### 2.3 Key Features
1. **Supplier Onboarding**:
   - Multi-step registration wizard
   - Document upload with progress tracking
   - Email verification
   - Admin approval workflow

2. **Admin Panel**:
   - Review pending suppliers
   - Verify documents
   - Approve/reject applications
   - Send feedback to suppliers

---

## Phase 3: Catalog, Quality Tiers & Quote Builder (Weeks 6-8)

### 3.1 Product Catalog Management
- Supplier product catalog
- Quality tier system (Standard, Premium, Organic)
- Bulk upload via CSV
- Product variants and attributes

### 3.2 Database Schema (Phase 3)
```sql
-- Categories
categories (
  id uuid PRIMARY KEY,
  name text,
  parent_id uuid,
  icon text,
  sort_order integer
)

-- Products
products (
  id uuid PRIMARY KEY,
  supplier_id uuid,
  category_id uuid,
  name text,
  description text,
  sku text UNIQUE,
  base_unit text, -- 'kg', 'pcs', 'box'
  minimum_order_quantity numeric,
  quality_tier text, -- 'standard', 'premium', 'organic'
  images text[],
  attributes jsonb,
  is_active boolean,
  created_at timestamptz
)

-- Product Pricing
product_pricing (
  id uuid PRIMARY KEY,
  product_id uuid,
  min_quantity numeric,
  max_quantity numeric,
  price_per_unit numeric,
  effective_date date,
  end_date date
)

-- Product Inventory
product_inventory (
  id uuid PRIMARY KEY,
  product_id uuid,
  available_quantity numeric,
  reserved_quantity numeric,
  warehouse_location text,
  last_updated timestamptz
)

-- Quality Certifications
quality_certifications (
  id uuid PRIMARY KEY,
  product_id uuid,
  certification_type text, -- 'organic', 'fair_trade', 'halal'
  certifying_body text,
  certificate_url text,
  valid_until date
)
```

### 3.3 Key Features
1. **Supplier Catalog**:
   - Add/edit products
   - Set tiered pricing
   - Upload product images
   - Manage inventory
   - Bulk import products

2. **Quote Builder**:
   - Smart quote generation from catalog
   - Auto-calculate pricing based on quantity
   - Apply quality tier pricing
   - Discount management

3. **Buyer Product Discovery**:
   - Browse supplier catalogs
   - Filter by quality tier
   - Compare products across suppliers
   - Save favorite products

---

## Phase 4: Mixed Selection & Order Creation (Weeks 9-11)

### 4.1 Shopping Cart & Order Management
- Multi-supplier cart
- Order splitting by supplier
- Order tracking
- Payment integration preparation

### 4.2 Database Schema (Phase 4)
```sql
-- Shopping Cart
cart_items (
  id uuid PRIMARY KEY,
  buyer_id uuid,
  product_id uuid,
  quantity numeric,
  price_snapshot numeric,
  quality_tier text,
  added_at timestamptz
)

-- Orders
orders (
  id uuid PRIMARY KEY,
  order_number text UNIQUE,
  buyer_id uuid,
  total_amount numeric,
  status text, -- 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'
  payment_status text, -- 'pending', 'paid', 'failed'
  delivery_address jsonb,
  order_date timestamptz,
  created_at timestamptz
)

-- Order Items
order_items (
  id uuid PRIMARY KEY,
  order_id uuid,
  product_id uuid,
  supplier_id uuid,
  quantity numeric,
  unit_price numeric,
  total_price numeric,
  quality_tier text,
  status text -- 'pending', 'confirmed', 'shipped', 'delivered'
)

-- Supplier Orders (split orders)
supplier_orders (
  id uuid PRIMARY KEY,
  parent_order_id uuid,
  supplier_id uuid,
  order_number text,
  total_amount numeric,
  status text,
  created_at timestamptz
)
```

### 4.3 Key Features
1. **Cart Management**:
   - Add products from multiple suppliers
   - Update quantities
   - Apply quality tier selection
   - Real-time price calculation

2. **Order Processing**:
   - Automatic order splitting by supplier
   - Order confirmation workflow
   - Inventory reservation
   - Order status tracking

3. **Notifications**:
   - Email notifications for order updates
   - In-app notification system

---

## Phase 5: Delivery, Slots & Payments (Weeks 12-14)

### 5.1 Delivery Management & Payment Processing
- Delivery slot booking
- Real-time tracking
- Payment integration (Stripe)
- Invoice generation

### 5.2 Database Schema (Phase 5)
```sql
-- Delivery Slots
delivery_slots (
  id uuid PRIMARY KEY,
  supplier_id uuid,
  delivery_date date,
  time_window text, -- '8AM-12PM', '12PM-4PM', '4PM-8PM'
  capacity integer,
  booked_capacity integer,
  is_available boolean
)

-- Order Deliveries
order_deliveries (
  id uuid PRIMARY KEY,
  order_id uuid,
  supplier_order_id uuid,
  delivery_slot_id uuid,
  delivery_address jsonb,
  delivery_status text, -- 'scheduled', 'in_transit', 'delivered', 'failed'
  driver_name text,
  driver_phone text,
  tracking_url text,
  delivered_at timestamptz
)

-- Payments
payments (
  id uuid PRIMARY KEY,
  order_id uuid,
  amount numeric,
  payment_method text, -- 'card', 'bank_transfer', 'credit'
  payment_gateway text, -- 'stripe', 'paypal'
  transaction_id text,
  status text, -- 'pending', 'completed', 'failed', 'refunded'
  paid_at timestamptz
)

-- Invoices
invoices (
  id uuid PRIMARY KEY,
  order_id uuid,
  invoice_number text UNIQUE,
  buyer_id uuid,
  supplier_id uuid,
  subtotal numeric,
  tax numeric,
  total numeric,
  invoice_url text,
  issued_at timestamptz,
  due_date date,
  paid_at timestamptz
)

-- Payment Splits (for multi-supplier orders)
payment_splits (
  id uuid PRIMARY KEY,
  payment_id uuid,
  supplier_id uuid,
  amount numeric,
  platform_fee numeric,
  net_amount numeric,
  status text, -- 'pending', 'transferred', 'failed'
  transferred_at timestamptz
)
```

### 5.3 Key Features
1. **Delivery Management**:
   - View available delivery slots
   - Book delivery slots
   - Track deliveries in real-time
   - Delivery confirmation with signature

2. **Payment Processing**:
   - Stripe integration
   - Multiple payment methods
   - Automatic payment splitting
   - Invoice generation

3. **Supplier Payment**:
   - Automatic fund transfers
   - Platform fee deduction
   - Payment history
   - Payout schedule

---

## Implementation Priorities

### Week 1-2: Foundation
- [ ] Set up Supabase project
- [ ] Configure authentication
- [ ] Create base database schema (Phase 1)
- [ ] Set up RLS policies
- [ ] Create user registration flows

### Week 3-4: Core RFQ Features
- [ ] RFQ creation form
- [ ] RFQ listing and filtering
- [ ] Quote submission form
- [ ] Quote management dashboard

### Week 5-6: Supplier System
- [ ] Supplier onboarding flow
- [ ] KYC document upload
- [ ] Admin approval workflow
- [ ] Supplier verification system

### Week 7-8: Catalog & Products
- [ ] Product catalog UI
- [ ] Product management forms
- [ ] Quality tier implementation
- [ ] Pricing tier system

### Week 9-10: Orders
- [ ] Shopping cart implementation
- [ ] Order creation flow
- [ ] Order splitting logic
- [ ] Order tracking system

### Week 11-12: Delivery
- [ ] Delivery slot booking
- [ ] Delivery scheduling UI
- [ ] Tracking integration

### Week 13-14: Payments & Polish
- [ ] Stripe integration
- [ ] Payment processing
- [ ] Invoice generation
- [ ] Final testing and bug fixes

---

## Technical Architecture

### Frontend Structure
```
src/
├── components/
│   ├── auth/
│   ├── buyer/
│   │   ├── RFQForm.tsx
│   │   ├── RFQList.tsx
│   │   ├── QuoteComparison.tsx
│   │   └── Cart.tsx
│   ├── supplier/
│   │   ├── OnboardingWizard.tsx
│   │   ├── ProductCatalog.tsx
│   │   ├── QuoteBuilder.tsx
│   │   └── OrderManagement.tsx
│   ├── admin/
│   │   ├── SupplierApproval.tsx
│   │   └── SystemSettings.tsx
│   └── shared/
│       ├── Header.tsx
│       ├── Sidebar.tsx
│       └── Notifications.tsx
├── contexts/
│   ├── AuthContext.tsx
│   ├── CartContext.tsx
│   └── NotificationContext.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── useRFQ.ts
│   ├── useProducts.ts
│   └── useOrders.ts
├── lib/
│   ├── supabase.ts
│   └── utils.ts
├── pages/
│   ├── Login.tsx
│   ├── BuyerDashboard.tsx
│   ├── SupplierDashboard.tsx
│   └── AdminDashboard.tsx
└── types/
    └── index.ts
```

### Edge Functions
```
supabase/functions/
├── create-order/
├── process-payment/
├── split-payment/
├── send-notification/
└── generate-invoice/
```

---

## Security Considerations

1. **Row Level Security (RLS)**:
   - Users can only see their own data
   - Suppliers can only edit their products
   - Buyers can only manage their RFQs and orders

2. **Data Encryption**:
   - Encrypt sensitive data (bank accounts, payment info)
   - Use Supabase's built-in encryption

3. **API Security**:
   - Rate limiting on Edge Functions
   - Input validation and sanitization
   - CORS configuration

4. **Authentication**:
   - JWT-based authentication
   - Role-based access control
   - Session management

---

## Next Steps

1. Review this implementation plan
2. Set up Supabase project
3. Create initial database migrations
4. Start with Phase 1 authentication and RFQ system
5. Iterate based on feedback

Would you like me to start implementing Phase 1?
