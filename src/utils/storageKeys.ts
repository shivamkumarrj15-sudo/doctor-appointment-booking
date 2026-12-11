// Strictly non-sensitive UI preferences & explicitly badged offline retry drafts ONLY.
// Authoritative CRM records, authentication, and team state live exclusively in Supabase PostgreSQL.
export const STORAGE_KEYS = {
  sessionVisit: 'growthpulse_session_visited_v5',
  sessionStart: 'growthpulse_session_start_v5',
  adPopupShown: 'growthpulse_ad_popup_shown_v5',
  unsyncedDrafts: 'growthpulse_unsynced_public_drafts_v5',
  uiPreferences: 'growthpulse_ui_preferences_v5',
  portalTheme: 'growthpulse_portal_theme_v1',
};
