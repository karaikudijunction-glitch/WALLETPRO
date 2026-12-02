import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.startsWith('http') &&
  !supabaseUrl.includes('your_supabase')
)

export const supabase = createClient(
  isSupabaseConfigured ? supabaseUrl : 'https://placeholder.supabase.co',
  isSupabaseConfigured ? supabaseAnonKey : 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
)

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          role: string
          must_change_password: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
      }
      people: {
        Row: {
          id: string
          user_id: string
          full_name: string
          relationship: string
          dob: string | null
          mobile: string | null
          email: string | null
          address: string | null
          photo_url: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
      }
      documents: {
        Row: {
          id: string
          user_id: string
          person_id: string | null
          name: string
          category: string
          subcategory: string | null
          doc_number: string | null
          issue_date: string | null
          expiry_date: string | null
          description: string | null
          tags: string[]
          file_path: string
          file_name: string
          file_size: number
          file_type: string
          created_at: string
          updated_at: string
        }
      }
      bank_accounts: {
        Row: {
          id: string
          user_id: string
          person_id: string | null
          account_holder: string
          bank_name: string
          branch: string | null
          account_type: string
          account_number: string
          ifsc: string | null
          swift: string | null
          upi_id: string | null
          purpose: string | null
          notes: string | null
          passbook_path: string | null
          created_at: string
          updated_at: string
        }
      }
      notes: {
        Row: {
          id: string
          user_id: string
          title: string
          content: string | null
          category: string | null
          tags: string[]
          is_pinned: boolean
          is_favorite: boolean
          is_archived: boolean
          created_at: string
          updated_at: string
        }
      }
      ideas: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          category: string | null
          priority: string
          status: string
          estimated_budget: number | null
          expected_start: string | null
          related_links: string[]
          created_at: string
          updated_at: string
        }
      }
      external_links: {
        Row: {
          id: string
          user_id: string
          title: string
          url: string
          category: string | null
          description: string | null
          favicon_url: string | null
          is_favorite: boolean
          tags: string[]
          created_at: string
          updated_at: string
        }
      }
      projects: {
        Row: {
          id: string
          user_id: string
          title: string
          client_name: string | null
          description: string | null
          technologies: string[]
          start_date: string | null
          deadline: string | null
          budget: number | null
          advance_payment: number | null
          pending_payment: number | null
          status: string
          notes: string | null
          created_at: string
          updated_at: string
        }
      }
      transactions: {
        Row: {
          id: string
          user_id: string
          project_id: string | null
          type: string
          category: string
          amount: number
          description: string | null
          date: string
          created_at: string
        }
      }
      activity_logs: {
        Row: {
          id: string
          user_id: string
          action: string
          entity_type: string
          entity_id: string | null
          details: Record<string, unknown> | null
          created_at: string
        }
      }
    }
  }
}
