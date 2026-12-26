/**
 * Types for the Stage 3 schema in supabase/migrations/20261226000000_init_schema.sql.
 *
 * These are written to match that migration exactly. Once the project exists,
 * regenerate them from the live database so drift is impossible:
 *
 *   npx supabase gen types typescript --project-id <your-project-ref> \
 *     --schema public > src/lib/supabase/database.types.ts
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type AnalysisType = "url" | "email" | "call" | "assistant";
export type RiskLevel = "safe" | "suspicious" | "high_risk";

export type ProfileRow = {
  id: string;
  full_name: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type AnalysisRow = {
  id: string;
  user_id: string;
  type: AnalysisType;
  subject: string | null;
  content: string | null;
  score: number;
  verdict: RiskLevel;
  reasons: Json;
  recommendations: Json;
  model: string | null;
  created_at: string;
};

export type AnalysisSummaryRow = {
  user_id: string;
  type: AnalysisType;
  verdict: RiskLevel;
  total: number;
  last_at: string | null;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: {
          id: string;
          full_name?: string;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      analyses: {
        Row: AnalysisRow;
        Insert: {
          id?: string;
          user_id: string;
          type: AnalysisType;
          subject?: string | null;
          content?: string | null;
          score: number;
          verdict: RiskLevel;
          reasons?: Json;
          recommendations?: Json;
          model?: string | null;
          created_at?: string;
        };
        Update: {
          subject?: string | null;
          content?: string | null;
          score?: number;
          verdict?: RiskLevel;
          reasons?: Json;
          recommendations?: Json;
          model?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      analysis_summary: {
        Row: AnalysisSummaryRow;
        Relationships: [];
      };
    };
    Functions: Record<string, never>;
    Enums: {
      analysis_type: AnalysisType;
      risk_level: RiskLevel;
    };
    CompositeTypes: Record<string, never>;
  };
};
