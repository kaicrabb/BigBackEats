import { z } from "zod";

const supabasePublicEnvSchema = z.object({
  url: z.string().url(),
  anonKey: z.string().min(20),
});

export type SupabasePublicEnv = z.infer<typeof supabasePublicEnvSchema>;

export function getSupabaseEnv(): SupabasePublicEnv | null {
  const parsed = supabasePublicEnvSchema.safeParse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });

  if (!parsed.success) {
    return null;
  }

  return parsed.data;
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseEnv() !== null;
}
