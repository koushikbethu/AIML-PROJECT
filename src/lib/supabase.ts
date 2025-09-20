import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: 'pkce'
  },
  global: {
    headers: {
      'x-client-info': 'behav-ai-web'
    }
  },
  db: {
    schema: 'public'
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
})

// Database types
export interface UserProfile {
  id: string
  email: string
  full_name: string
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface InterviewSession {
  id: string
  user_id: string
  session_type: 'behavioral' | 'leadership' | 'communication' | 'problem_solving'
  score: number
  feedback: string
  audio_url?: string
  transcript?: string
  created_at: string
  completed_at?: string
}

export interface VoiceAnalysis {
  id: string
  session_id: string
  clarity_score: number
  emotional_score: number
  confidence_score: number
  pace_score: number
  created_at: string
}
