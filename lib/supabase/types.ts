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
      customers: {
        Row: {
          id: string
          user_id: string
          full_name: string
          email: string | null
          phone: string | null
          date_of_birth: string | null
          gender: string | null
          city: string | null
          occupation: string | null
          annual_income: number
          monthly_income: number
          savings: number
          investments: number
          monthly_expenses: number
          loans: number
          marital_status: string
          children_count: number
          dependents_count: number
          height: number | null
          weight: number | null
          smoking: boolean
          alcohol: boolean
          existing_diseases: string
          existing_insurance: string
          goals: Json
          risk_appetite: string
          budget: number
          preferred_premium: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          full_name: string
          email?: string | null
          phone?: string | null
          date_of_birth?: string | null
          gender?: string | null
          city?: string | null
          occupation?: string | null
          annual_income?: number
          monthly_income?: number
          savings?: number
          investments?: number
          monthly_expenses?: number
          loans?: number
          marital_status?: string
          children_count?: number
          dependents_count?: number
          height?: number | null
          weight?: number | null
          smoking?: boolean
          alcohol?: boolean
          existing_diseases?: string
          existing_insurance?: string
          goals?: Json
          risk_appetite?: string
          budget?: number
          preferred_premium?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          full_name?: string
          email?: string | null
          phone?: string | null
          date_of_birth?: string | null
          gender?: string | null
          city?: string | null
          occupation?: string | null
          annual_income?: number
          monthly_income?: number
          savings?: number
          investments?: number
          monthly_expenses?: number
          loans?: number
          marital_status?: string
          children_count?: number
          dependents_count?: number
          height?: number | null
          weight?: number | null
          smoking?: boolean
          alcohol?: boolean
          existing_diseases?: string
          existing_insurance?: string
          goals?: Json
          risk_appetite?: string
          budget?: number
          preferred_premium?: string
          created_at?: string
          updated_at?: string
        }
      }
      recommendations: {
        Row: {
          id: string
          customer_id: string
          user_id: string
          customer_summary: Json
          financial_analysis: Json
          risk_analysis: Json
          recommended_insurance: Json
          coverage_amount: number
          estimated_premium: number
          alternative_plans: Json
          suitability_score: number
          confidence_score: number
          ai_explanation: string
          important_notes: Json
          created_at: string
        }
        Insert: {
          id?: string
          customer_id: string
          user_id?: string
          customer_summary?: Json
          financial_analysis?: Json
          risk_analysis?: Json
          recommended_insurance?: Json
          coverage_amount?: number
          estimated_premium?: number
          alternative_plans?: Json
          suitability_score?: number
          confidence_score?: number
          ai_explanation?: string
          important_notes?: Json
          created_at?: string
        }
        Update: {
          id?: string
          customer_id?: string
          user_id?: string
          customer_summary?: Json
          financial_analysis?: Json
          risk_analysis?: Json
          recommended_insurance?: Json
          coverage_amount?: number
          estimated_premium?: number
          alternative_plans?: Json
          suitability_score?: number
          confidence_score?: number
          ai_explanation?: string
          important_notes?: Json
          created_at?: string
        }
      }
      reports: {
        Row: {
          id: string
          recommendation_id: string
          user_id: string
          report_type: string
          file_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          recommendation_id: string
          user_id?: string
          report_type?: string
          file_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          recommendation_id?: string
          user_id?: string
          report_type?: string
          file_url?: string | null
          created_at?: string
        }
      }
      chat_sessions: {
        Row: {
          id: string
          user_id: string
          messages: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          messages?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          messages?: Json
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}

export type Customer = Database['public']['Tables']['customers']['Row']
export type CustomerInsert = Database['public']['Tables']['customers']['Insert']
export type CustomerUpdate = Database['public']['Tables']['customers']['Update']

export type Recommendation = Database['public']['Tables']['recommendations']['Row']
export type RecommendationInsert = Database['public']['Tables']['recommendations']['Insert']
export type RecommendationUpdate = Database['public']['Tables']['recommendations']['Update']

export type Report = Database['public']['Tables']['reports']['Row']
export type ReportInsert = Database['public']['Tables']['reports']['Insert']

export type ChatSession = Database['public']['Tables']['chat_sessions']['Row']
export type ChatSessionInsert = Database['public']['Tables']['chat_sessions']['Insert']
export type ChatSessionUpdate = Database['public']['Tables']['chat_sessions']['Update']
