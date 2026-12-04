import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { isDemoMode } from '@/demo/demoMode';
import { demoAuth } from '@/demo/demoAuth';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!isDemoMode && (!supabaseUrl || !supabaseAnonKey)) {
  // Falha alto e cedo em vez de deixar o SDK do Supabase tentar (e falhar
  // de forma confusa) sem configuração — ver .env.example.
  console.error(
    JSON.stringify({
      level: 'error',
      message: 'VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY não configuradas — auth não vai funcionar.',
    }),
  );
}

// Modo demo (VITE_DEMO_MODE=true): sem Supabase, auth simulada no navegador — ver src/demo/.
export const supabase: SupabaseClient = isDemoMode
  ? ({ auth: demoAuth } as unknown as SupabaseClient)
  : createClient(supabaseUrl ?? '', supabaseAnonKey ?? '');
