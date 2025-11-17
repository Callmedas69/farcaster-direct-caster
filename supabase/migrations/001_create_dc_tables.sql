-- Direct Cast System Database Schema
-- This migration creates all necessary tables for the DC system

-- Table: dc_sends
-- Tracks every sent DC with full audit trail
CREATE TABLE IF NOT EXISTS dc_sends (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fid BIGINT NOT NULL,
  message TEXT NOT NULL,
  idempotency_key UUID NOT NULL UNIQUE,
  sent_at TIMESTAMPTZ DEFAULT NOW(),
  success BOOLEAN NOT NULL,
  error_message TEXT,
  retry_count INT DEFAULT 0
);

-- Create index for efficient FID + timestamp queries
CREATE INDEX IF NOT EXISTS idx_fid_sent_at ON dc_sends(fid, sent_at);

-- Create index for success queries
CREATE INDEX IF NOT EXISTS idx_success_sent_at ON dc_sends(success, sent_at);

-- Table: dc_state
-- Maintains scheduler state (singleton pattern)
CREATE TABLE IF NOT EXISTS dc_state (
  id TEXT PRIMARY KEY DEFAULT 'singleton',
  is_running BOOLEAN DEFAULT FALSE,
  current_cycle_start TIMESTAMPTZ,
  sends_today INT DEFAULT 0,
  last_send_at TIMESTAMPTZ,
  last_error TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT singleton_check CHECK (id = 'singleton')
);

-- Table: dc_config
-- Configuration storage for runtime settings
CREATE TABLE IF NOT EXISTS dc_config (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert initial state record
INSERT INTO dc_state (id, is_running, sends_today)
VALUES ('singleton', false, 0)
ON CONFLICT (id) DO NOTHING;

-- Optional: Add Row Level Security (RLS) policies if needed
-- ALTER TABLE dc_sends ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE dc_state ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE dc_config ENABLE ROW LEVEL SECURITY;

-- Create a function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for dc_state
CREATE TRIGGER update_dc_state_updated_at
    BEFORE UPDATE ON dc_state
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create trigger for dc_config
CREATE TRIGGER update_dc_config_updated_at
    BEFORE UPDATE ON dc_config
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
