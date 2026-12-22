
const SUPABASE_URL = "https://boqdirhlzikuvsgudnlz.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_RBilQcQT6N07tnnRH5qsiA_EM_0jAmf";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

window.supabaseClient = supabaseClient;
