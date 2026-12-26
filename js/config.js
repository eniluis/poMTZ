const SUPABASE_URL = "https://swgqjmowhdkzaodkyvpj.supabase.co";
const SUPABASE_KEY = "sb_publishable_1PeWHaPebHs1e_vqsqr6Fw_KvQjSl-e";

window.supabaseClient = window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;