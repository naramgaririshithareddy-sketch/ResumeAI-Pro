/*
  AI Resume Builder & ATS Optimizer - Supabase Client Interface
  Manages client-side database connections, local credential storage fallback,
  and authentication verification states.
*/

(function() {
  // 1. Get credentials from either window ENV (build deployment) or LocalStorage (local development fallback)
  let supabaseUrl = window.ENV_SUPABASE_URL || localStorage.getItem("RESUMEAI_SUPABASE_URL") || "";
  let supabaseAnonKey = window.ENV_SUPABASE_ANON_KEY || localStorage.getItem("RESUMEAI_SUPABASE_ANON_KEY") || "";

  // Sanitize trailing slashes, spaces, and strip /rest/v1 path suffix
  if (supabaseUrl) {
    const sanitizedUrl = supabaseUrl.trim().replace(/\/rest\/v1\/?$/, "").replace(/\/$/, "");
    if (sanitizedUrl !== supabaseUrl) {
      supabaseUrl = sanitizedUrl;
      if (!window.ENV_SUPABASE_URL && localStorage.getItem("RESUMEAI_SUPABASE_URL")) {
        localStorage.setItem("RESUMEAI_SUPABASE_URL", sanitizedUrl);
      }
    }
  }
  if (supabaseAnonKey) supabaseAnonKey = supabaseAnonKey.trim();

  let supabaseClient = null;

  // 2. Initialize Supabase if credentials exist
  if (supabaseUrl && supabaseAnonKey && window.supabase) {
    try {
      supabaseClient = window.supabase.createClient(supabaseUrl, supabaseAnonKey);
    } catch (err) {
      console.error("Failed to initialize Supabase client:", err);
    }
  }

  // 3. Expose client and helpers to global scope
  window.supabaseService = {
    getClient: function() {
      return supabaseClient;
    },
    isConfigured: function() {
      return supabaseClient !== null;
    },
    saveCredentials: function(url, key) {
      if (!url || !key) return false;
      url = url.trim().replace(/\/rest\/v1\/?$/, "").replace(/\/$/, "");
      key = key.trim();

      try {
        if (window.supabase) {
          const client = window.supabase.createClient(url, key);
          // Test client basic structure
          if (client) {
            localStorage.setItem("RESUMEAI_SUPABASE_URL", url);
            localStorage.setItem("RESUMEAI_SUPABASE_ANON_KEY", key);
            supabaseClient = client;
            return true;
          }
        }
      } catch (err) {
        console.error("Credentials validation failed:", err);
      }
      return false;
    },
    clearCredentials: function() {
      localStorage.removeItem("RESUMEAI_SUPABASE_URL");
      localStorage.removeItem("RESUMEAI_SUPABASE_ANON_KEY");
      supabaseClient = null;
    }
  };
})();
