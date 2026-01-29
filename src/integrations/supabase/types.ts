export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      farmer_details: {
        Row: {
          annual_income: number | null
          created_at: string
          farm_location: string | null
          farming_experience_years: number | null
          id: string
          land_size_acres: number | null
          primary_crop: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          annual_income?: number | null
          created_at?: string
          farm_location?: string | null
          farming_experience_years?: number | null
          id?: string
          land_size_acres?: number | null
          primary_crop?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          annual_income?: number | null
          created_at?: string
          farm_location?: string | null
          farming_experience_years?: number | null
          id?: string
          land_size_acres?: number | null
          primary_crop?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      insurance_applications: {
        Row: {
          ai_recommendation: string | null
          ai_risk_level: Database["public"]["Enums"]["risk_level"] | null
          ai_risk_score: number | null
          coverage_amount: number
          created_at: string
          crop_type: string
          farmer_id: string
          id: string
          land_size_acres: number
          loan_application_id: string | null
          location: string
          policy_end_date: string | null
          policy_start_date: string | null
          premium_amount: number | null
          reviewed_at: string | null
          reviewer_id: string | null
          reviewer_notes: string | null
          status: Database["public"]["Enums"]["insurance_status"]
          updated_at: string
          weather_risk_factor: string | null
        }
        Insert: {
          ai_recommendation?: string | null
          ai_risk_level?: Database["public"]["Enums"]["risk_level"] | null
          ai_risk_score?: number | null
          coverage_amount: number
          created_at?: string
          crop_type: string
          farmer_id: string
          id?: string
          land_size_acres: number
          loan_application_id?: string | null
          location: string
          policy_end_date?: string | null
          policy_start_date?: string | null
          premium_amount?: number | null
          reviewed_at?: string | null
          reviewer_id?: string | null
          reviewer_notes?: string | null
          status?: Database["public"]["Enums"]["insurance_status"]
          updated_at?: string
          weather_risk_factor?: string | null
        }
        Update: {
          ai_recommendation?: string | null
          ai_risk_level?: Database["public"]["Enums"]["risk_level"] | null
          ai_risk_score?: number | null
          coverage_amount?: number
          created_at?: string
          crop_type?: string
          farmer_id?: string
          id?: string
          land_size_acres?: number
          loan_application_id?: string | null
          location?: string
          policy_end_date?: string | null
          policy_start_date?: string | null
          premium_amount?: number | null
          reviewed_at?: string | null
          reviewer_id?: string | null
          reviewer_notes?: string | null
          status?: Database["public"]["Enums"]["insurance_status"]
          updated_at?: string
          weather_risk_factor?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "insurance_applications_loan_application_id_fkey"
            columns: ["loan_application_id"]
            isOneToOne: false
            referencedRelation: "loan_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      insurance_claims: {
        Row: {
          ai_needs_manual_review: boolean | null
          ai_verification_result: string | null
          ai_verification_score: number | null
          approved_amount: number | null
          claim_amount: number
          created_at: string
          damage_date: string
          damage_description: string
          damage_images: string[] | null
          farmer_id: string
          id: string
          insurance_id: string
          reviewed_at: string | null
          reviewer_id: string | null
          reviewer_notes: string | null
          status: Database["public"]["Enums"]["claim_status"]
          updated_at: string
        }
        Insert: {
          ai_needs_manual_review?: boolean | null
          ai_verification_result?: string | null
          ai_verification_score?: number | null
          approved_amount?: number | null
          claim_amount: number
          created_at?: string
          damage_date: string
          damage_description: string
          damage_images?: string[] | null
          farmer_id: string
          id?: string
          insurance_id: string
          reviewed_at?: string | null
          reviewer_id?: string | null
          reviewer_notes?: string | null
          status?: Database["public"]["Enums"]["claim_status"]
          updated_at?: string
        }
        Update: {
          ai_needs_manual_review?: boolean | null
          ai_verification_result?: string | null
          ai_verification_score?: number | null
          approved_amount?: number | null
          claim_amount?: number
          created_at?: string
          damage_date?: string
          damage_description?: string
          damage_images?: string[] | null
          farmer_id?: string
          id?: string
          insurance_id?: string
          reviewed_at?: string | null
          reviewer_id?: string | null
          reviewer_notes?: string | null
          status?: Database["public"]["Enums"]["claim_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "insurance_claims_insurance_id_fkey"
            columns: ["insurance_id"]
            isOneToOne: false
            referencedRelation: "insurance_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      loan_applications: {
        Row: {
          ai_recommendation: string | null
          ai_risk_level: Database["public"]["Enums"]["risk_level"] | null
          ai_risk_score: number | null
          created_at: string
          crop_type: string
          farmer_id: string
          id: string
          include_insurance: boolean | null
          land_size_acres: number
          loan_amount: number
          loan_purpose: string
          location: string
          previous_defaults: boolean | null
          previous_loans_count: number | null
          repayment_period_months: number
          reviewed_at: string | null
          reviewer_id: string | null
          reviewer_notes: string | null
          status: Database["public"]["Enums"]["loan_status"]
          updated_at: string
        }
        Insert: {
          ai_recommendation?: string | null
          ai_risk_level?: Database["public"]["Enums"]["risk_level"] | null
          ai_risk_score?: number | null
          created_at?: string
          crop_type: string
          farmer_id: string
          id?: string
          include_insurance?: boolean | null
          land_size_acres: number
          loan_amount: number
          loan_purpose: string
          location: string
          previous_defaults?: boolean | null
          previous_loans_count?: number | null
          repayment_period_months: number
          reviewed_at?: string | null
          reviewer_id?: string | null
          reviewer_notes?: string | null
          status?: Database["public"]["Enums"]["loan_status"]
          updated_at?: string
        }
        Update: {
          ai_recommendation?: string | null
          ai_risk_level?: Database["public"]["Enums"]["risk_level"] | null
          ai_risk_score?: number | null
          created_at?: string
          crop_type?: string
          farmer_id?: string
          id?: string
          include_insurance?: boolean | null
          land_size_acres?: number
          loan_amount?: number
          loan_purpose?: string
          location?: string
          previous_defaults?: boolean | null
          previous_loans_count?: number | null
          repayment_period_months?: number
          reviewed_at?: string | null
          reviewer_id?: string | null
          reviewer_notes?: string | null
          status?: Database["public"]["Enums"]["loan_status"]
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          address: string | null
          created_at: string
          full_name: string
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          address?: string | null
          created_at?: string
          full_name: string
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          created_at?: string
          full_name?: string
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "farmer" | "bank_manager" | "insurance_officer"
      claim_status: "pending" | "under_review" | "approved" | "rejected"
      insurance_status: "pending" | "active" | "expired" | "claimed"
      loan_status: "pending" | "approved" | "rejected"
      risk_level: "low" | "medium" | "high"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["farmer", "bank_manager", "insurance_officer"],
      claim_status: ["pending", "under_review", "approved", "rejected"],
      insurance_status: ["pending", "active", "expired", "claimed"],
      loan_status: ["pending", "approved", "rejected"],
      risk_level: ["low", "medium", "high"],
    },
  },
} as const
