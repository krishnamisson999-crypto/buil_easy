export type UserRole = 'buyer' | 'supplier' | 'admin';
export type CompanyType = 'buyer' | 'supplier';
export type RFQStatus = 'draft' | 'published' | 'closed';
export type QuoteStatus = 'pending' | 'accepted' | 'rejected';
export type CompanyStatus = 'active' | 'pending' | 'suspended';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  company_id: string | null;
  full_name: string;
  phone: string;
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: string;
  name: string;
  type: CompanyType;
  contact_email: string;
  phone: string;
  address: {
    street?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    country?: string;
  };
  status: CompanyStatus;
  created_at: string;
  updated_at: string;
}

export interface RFQ {
  id: string;
  buyer_id: string;
  title: string;
  description: string;
  category: string;
  delivery_location: string;
  preferred_delivery_date: string | null;
  budget_range: {
    min?: number;
    max?: number;
    currency?: string;
  };
  status: RFQStatus;
  created_at: string;
  updated_at: string;
}

export interface RFQItem {
  id: string;
  rfq_id: string;
  product_name: string;
  quantity: number;
  unit: string;
  specifications: Record<string, unknown>;
  created_at: string;
}

export interface Quote {
  id: string;
  rfq_id: string;
  supplier_id: string;
  total_amount: number;
  delivery_timeline: string;
  notes: string;
  status: QuoteStatus;
  created_at: string;
  updated_at: string;
}

export interface QuoteItem {
  id: string;
  quote_id: string;
  rfq_item_id: string;
  unit_price: number;
  quantity: number;
  total_price: number;
  notes: string;
}

export interface RFQWithItems extends RFQ {
  items: RFQItem[];
}

export interface QuoteWithItems extends Quote {
  items: QuoteItem[];
  supplier?: User;
}
