import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!supabaseUrl || !supabaseAnonKey) {
  // Falha alto e cedo em vez de deixar o SDK do Supabase tentar (e falhar
  // de forma confusa) sem configuração — ver .env.example.
  console.error(
    JSON.stringify({
      level: 'error',
      message: 'VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY não configuradas — auth não vai funcionar.',
    }),
  );
}

export const supabase = createClient(supabaseUrl ?? '', supabaseAnonKey ?? '');
