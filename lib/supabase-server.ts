import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function getServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Appelé depuis un Server Component : les cookies ne peuvent pas y être modifiés
        }
      },
    },
  });
}

export async function getActiveProfileId(): Promise<string> {
  const supabase = await getServerSupabase();
  if (!supabase) {
    return 'demo-user';
  }

  const { data } = await supabase.auth.getUser();
  return data.user?.id || 'demo-user';
}