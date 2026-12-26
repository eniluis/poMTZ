// js/config.js
export const SUPABASE_URL = "https://swgqjmowhdkzaodkyvpj.supabase.co";
export const SUPABASE_KEY = "sb_publishable_1PeWHaPebHs1e_vqsqr6Fw_KvQjSl-e";

// Cliente global listo para usar en app.js
window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);