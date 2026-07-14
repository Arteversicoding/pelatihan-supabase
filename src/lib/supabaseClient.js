import { createClient } from '@supabase/supabase-js';

// Konfigurasi Supabase
// Masukkan URL dan Anon Key dari proyek Supabase Anda.
// Kedua data ini aman ditaruh di client-side karena database dilindungi oleh RLS (Row Level Security).
const SUPABASE_URL = "https://aafhagandxtkenwbnoym.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhZmhhZ2FuZHh0a2Vud2Jub3ltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM4NjU2NzIsImV4cCI6MjA5OTQ0MTY3Mn0.CU2XX-3snz0i9xGpgdb3PfU-wjzsUbjeZ2hyQ2bLkVE";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
