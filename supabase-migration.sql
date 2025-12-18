-- Maxing Club - Supabase Database Schema
-- Ce fichier contient le schéma complet de la base de données

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  aura INTEGER NOT NULL DEFAULT 50 CHECK (aura <= 100),
  created_at BIGINT NOT NULL
);

-- Behaviors table
CREATE TABLE IF NOT EXISTS behaviors (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  description TEXT NOT NULL,
  aura_impact INTEGER NOT NULL,
  created_at BIGINT NOT NULL
);

-- Aura proposals table
CREATE TABLE IF NOT EXISTS aura_proposals (
  id TEXT PRIMARY KEY,
  target_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  initiator_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  behavior_id TEXT NOT NULL REFERENCES behaviors(id) ON DELETE CASCADE,
  aura_delta INTEGER NOT NULL,
  reason TEXT NOT NULL,
  votes JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at BIGINT NOT NULL
);

-- Behavior proposals table
CREATE TABLE IF NOT EXISTS behavior_proposals (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  description TEXT NOT NULL,
  aura_impact INTEGER NOT NULL,
  initiator_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  votes JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at BIGINT NOT NULL
);

-- User proposals table
CREATE TABLE IF NOT EXISTS user_proposals (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  initiator_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  votes JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at BIGINT NOT NULL
);

-- History table
CREATE TABLE IF NOT EXISTS history (
  id TEXT PRIMARY KEY,
  action_type TEXT NOT NULL CHECK (action_type IN ('aura_change', 'behavior_added', 'user_added')),
  initiator_id TEXT NOT NULL,
  target_id TEXT NOT NULL,
  description TEXT NOT NULL,
  result TEXT NOT NULL,
  created_at BIGINT NOT NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_aura_proposals_status ON aura_proposals(status);
CREATE INDEX IF NOT EXISTS idx_behavior_proposals_status ON behavior_proposals(status);
CREATE INDEX IF NOT EXISTS idx_user_proposals_status ON user_proposals(status);
CREATE INDEX IF NOT EXISTS idx_history_created_at ON history(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_history_initiator ON history(initiator_id);
CREATE INDEX IF NOT EXISTS idx_history_target ON history(target_id);

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE behaviors ENABLE ROW LEVEL SECURITY;
ALTER TABLE aura_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE behavior_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE history ENABLE ROW LEVEL SECURITY;

-- Create policies (allow all for MVP - customize based on your auth needs)
CREATE POLICY "Allow all operations on users" ON users FOR ALL USING (true);
CREATE POLICY "Allow all operations on behaviors" ON behaviors FOR ALL USING (true);
CREATE POLICY "Allow all operations on aura_proposals" ON aura_proposals FOR ALL USING (true);
CREATE POLICY "Allow all operations on behavior_proposals" ON behavior_proposals FOR ALL USING (true);
CREATE POLICY "Allow all operations on user_proposals" ON user_proposals FOR ALL USING (true);
CREATE POLICY "Allow all operations on history" ON history FOR ALL USING (true);

-- Enable Realtime for tables
ALTER PUBLICATION supabase_realtime ADD TABLE users;
ALTER PUBLICATION supabase_realtime ADD TABLE behaviors;
ALTER PUBLICATION supabase_realtime ADD TABLE aura_proposals;
ALTER PUBLICATION supabase_realtime ADD TABLE behavior_proposals;
ALTER PUBLICATION supabase_realtime ADD TABLE user_proposals;
ALTER PUBLICATION supabase_realtime ADD TABLE history;

-- Insert default behaviors
INSERT INTO behaviors (id, label, description, aura_impact, created_at)
VALUES 
  ('behavior-1', 'Mauvais comportement', 'Comportement inapproprié ou déplacé', -10, EXTRACT(EPOCH FROM NOW()) * 1000),
  ('behavior-2', 'Manque de respect', 'Irrespect envers un membre', -15, EXTRACT(EPOCH FROM NOW()) * 1000),
  ('behavior-3', 'Bonne action', 'Action positive pour le groupe', 10, EXTRACT(EPOCH FROM NOW()) * 1000),
  ('behavior-4', 'Leadership', 'Prise d''initiative pour le groupe', 5, EXTRACT(EPOCH FROM NOW()) * 1000),
  ('behavior-5', 'Retard répété', 'Retards fréquents aux rendez-vous', -5, EXTRACT(EPOCH FROM NOW()) * 1000)
ON CONFLICT (id) DO NOTHING;
