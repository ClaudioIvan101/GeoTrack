import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';

if (!env.supabaseUrl || !env.supabaseServiceKey) {
  console.warn('⚠️ Faltan las variables de entorno de Supabase (SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY)');
}

// Cliente con Service Role Key: Ideal para operaciones del backend (ignora RLS)
export const supabaseAdmin = createClient(
  env.supabaseUrl,
  env.supabaseServiceKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

// Cliente con Anon Key: Ideal para autenticación y operaciones limitadas por RLS
export const supabase = createClient(
  env.supabaseUrl,
  env.supabaseKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);
