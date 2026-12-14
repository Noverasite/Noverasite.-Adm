import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://lmpzxkctfehannknlwwo.supabase.co";

const SUPABASE_KEY = "sb_publishable_upmi62I1P-6jPd5KD_7vTQ_gSWqOwoE";

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
