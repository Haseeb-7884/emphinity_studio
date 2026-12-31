import postgres from 'postgres';
import { createHandler } from './handler.ts';

const env = (name: string) => {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing ${name}`);
  return value;
};

// Until the live address is set in these two secrets, attendance works only on localhost.
const rpID = Deno.env.get('ATTENDANCE_RP_ID') || 'localhost';
const origins = Deno.env.get('ATTENDANCE_ORIGINS') || 'http://localhost:5173,http://localhost:5174';

Deno.serve(createHandler({
  sql: postgres(env('SUPABASE_DB_URL'), { prepare: false, max: 2 }),
  rpID,
  origins: origins.split(',').map((o) => o.trim()),
  timeZone: 'Asia/Karachi',
  // Set by Cloudflare in front of Supabase. Never use x-forwarded-for here:
  // the caller can write their own value into it.
  clientIp: (req) => req.headers.get('cf-connecting-ip'),
  getUserId: async (token) => {
    const res = await fetch(`${env('SUPABASE_URL')}/auth/v1/user`, {
      headers: { authorization: `Bearer ${token}`, apikey: env('SUPABASE_ANON_KEY') },
    });
    return res.ok ? (await res.json()).id ?? null : null;
  },
}));
