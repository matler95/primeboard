import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://udxcmpxytmshgaxdnkai.supabase.co';
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_f5W6XPEkfEHw1DmfDncuHA_MLbFS0EK';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Helper keys for our sync engine
export const SYNC_KEYS = {
  DASHBOARD: 'dashboard',
  GYM: 'po-coach',
  SUPPLEMENTS: 'supplement-tracker',
  WATER: 'po-water',
  INTEGRATIONS: 'integrations'
};
