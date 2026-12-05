// Strictly non-sensitive UI preferences & explicitly badged offline retry drafts ONLY.
// Authoritative CRM records, authentication, and team state live exclusively in Supabase PostgreSQL.
export const STORAGE_KEYS = {
  sessionVisit: 'predator_session_visited_v5',
  sessionStart: 'predator_session_start_v5',
  adPopupShown: 'predator_ad_popup_shown_v5',
  unsyncedDrafts: 'predator_unsynced_public_drafts_v5',
  uiPreferences: 'predator_ui_preferences_v5',
  portalTheme: 'predator_portal_theme_v1',
};
