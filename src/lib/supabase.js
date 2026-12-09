import { createClient } from '@supabase/supabase-js';

// Accept the URL however it was pasted: strips spaces, trailing slashes and a stray /rest/v1 (the client adds its own).
const url = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '').replace(/\/(rest|auth|storage)\/v1$/, '').replace(/\/+$/, '');
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// When env vars are missing the app falls back to the bundled sample catalogue.
export const supabaseEnabled = Boolean(url && key);
export const supabase = supabaseEnabled ? createClient(url, key) : null;
