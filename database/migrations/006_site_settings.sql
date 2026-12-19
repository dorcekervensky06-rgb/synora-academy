-- Public site settings managed by authorized Academy administrators.
CREATE TABLE IF NOT EXISTS site_settings (
 setting_key TEXT PRIMARY KEY,
 setting_value JSONB NOT NULL DEFAULT '{}'::jsonb,
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);