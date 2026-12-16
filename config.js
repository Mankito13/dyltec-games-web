// ==============================================================================
// DYLTEC GAMES — Public Web Configuration
// ==============================================================================
// IMPORTANT SECURITY NOTE:
//   - ONLY paste your public `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`) here.
//   - NEVER paste your `sb_secret_...` key into any website or frontend file!
//   - Leave empty to run in instant Local Preview / Demo Mode until you connect Supabase.
// ==============================================================================

export const SITE_CONFIG = {
  studioName: 'DYLTEC Games',
  contactEmail: 'dyltecgames@gmail.com',
  privacyEmail: 'dyltecgames@gmail.com',
  websiteUrl: 'https://dyltecgames.com',

  // Connect your live Supabase project (same project as Ascension of Gods!)
  supabaseUrl: 'https://cbhwblarkukutxzmndsa.supabase.co',
  supabasePublishableKey: 'sb_publishable_hFLbuvyiAP2mXZCp8zJ4oQ_SexeaS_U',

  // Store & Community Links (update once live on each store)
  links: {
    googlePlay: '', // e.g. 'https://play.google.com/store/apps/details?id=com.dyltecgames.ascensionofgods'
    steam: '',
    epic: '',
    github: 'https://github.com/Mankito13',
    discord: '',
    instagram: '',
    youtube: '',
  },

  // Optional external checkout backend endpoints (Supabase Edge Functions / Wompi / MercadoPago / Stripe)
  webShopCheckoutEndpoint: '',
};
