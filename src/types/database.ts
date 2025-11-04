export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          role: 'buyer' | 'supplier' | 'admin'
          company_id: string | null
          full_name: string
          phone: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          role: 'buyer' | 'supplier' | 'admin'
          company_id?: string | null
          full_name?: string
          phone?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          role?: 'buyer' | 'supplier' | 'admin'
          company_id?: string | null
          full_name?: string
          phone?: string
          created_at?: string
          updated_at?: string
        }
      }
      companies: {
        Row: {
          id: string
          name: string
          type: 'buyer' | 'supplier'
          contact_email: string
          phone: string
          address: Json
          status: 'active' | 'pending' | 'suspended'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          type: 'buyer' | 'supplier'
          contact_email: string
          phone?: string
          address?: Json
          status?: 'active' | 'pending' | 'suspended'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          type?: 'buyer' | 'supplier'
          contact_email?: string
          phone?: string
          address?: Json
          status?: 'active' | 'pending' | 'suspended'
          created_at?: string
          updated_at?: string
        }
      }
      rfqs: {
        Row: {
          id: string
          buyer_id: string
          title: string
          description: string
          category: string
          delivery_location: string
          preferred_delivery_date: string | null
          budget_range: Json
          status: 'draft' | 'published' | 'closed'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          buyer_id: string
          title: string
          description?: string
          category?: string
          delivery_location?: string
          preferred_delivery_date?: string | null
          budget_range?: Json
          status?: 'draft' | 'published' | 'closed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          buyer_id?: string
          title?: string
          description?: string
          category?: string
          delivery_location?: string
          preferred_delivery_date?: string | null
          budget_range?: Json
          status?: 'draft' | 'published' | 'closed'
          created_at?: string
          updated_at?: string
        }
      }
      rfq_items: {
        Row: {
          id: string
          rfq_id: string
          product_name: string
          quantity: number
          unit: string
          specifications: Json
          created_at: string
        }
        Insert: {
          id?: string
          rfq_id: string
          product_name: string
          quantity: number
          unit: string
          specifications?: Json
          created_at?: string
        }
        Update: {
          id?: string
          rfq_id?: string
          product_name?: string
          quantity?: number
          unit?: string
          specifications?: Json
          created_at?: string
        }
      }
      quotes: {
        Row: {
          id: string
          rfq_id: string
          supplier_id: string
          total_amount: number
          delivery_timeline: string
          notes: string
          status: 'pending' | 'accepted' | 'rejected'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          rfq_id: string
          supplier_id: string
          total_amount: number
          delivery_timeline?: string
          notes?: string
          status?: 'pending' | 'accepted' | 'rejected'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          rfq_id?: string
          supplier_id?: string
          total_amount?: number
          delivery_timeline?: string
          notes?: string
          status?: 'pending' | 'accepted' | 'rejected'
          created_at?: string
          updated_at?: string
        }
      }
      quote_items: {
        Row: {
          id: string
          quote_id: string
          rfq_item_id: string
          unit_price: number
          quantity: number
          total_price: number
          notes: string
        }
        Insert: {
          id?: string
          quote_id: string
          rfq_item_id: string
          unit_price: number
          quantity: number
          total_price: number
          notes?: string
        }
        Update: {
          id?: string
          quote_id?: string
          rfq_item_id?: string
          unit_price?: number
          quantity?: number
          total_price?: number
          notes?: string
        }
      }
    }
  }
}
