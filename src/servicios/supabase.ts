import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://ufqshrxmhhmrkaaisvmu.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVmcXNocnhtaGhtcmthYWlzdm11Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUyOTk3NDgsImV4cCI6MjExMDg3NTc0OH0.YiY9jvILnyIy1YAyh6uWsJcB8INz58h0Ps4BjLwdIDw'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce',
  },
})
