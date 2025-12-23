-- ============================================================================
-- MAXING CLUB - Schéma de base de données (VERSION CORRIGÉE)
-- ============================================================================
-- À exécuter dans Supabase SQL Editor
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. EXTENSIONS
-- ----------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------------------------------------
-- 2. TABLES
-- ----------------------------------------------------------------------------

-- Table profiles (profils utilisateurs)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  description TEXT DEFAULT 'Nouveau membre du Maxing Club',
  bio TEXT,
  objectif TEXT,
  aura_general INTEGER DEFAULT 100 NOT NULL,
  aura_mensuelle INTEGER DEFAULT 100 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  CONSTRAINT username_length CHECK (char_length(username) >= 3 AND char_length(username) <= 20),
  CONSTRAINT username_format CHECK (username ~ '^[a-zA-Z0-9_-]+$')
);

-- Table rules (règles/comportements prédéfinis)
CREATE TABLE IF NOT EXISTS public.rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  aura_value INTEGER NOT NULL,
  category TEXT CHECK (category IN ('popular', 'sanction')) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Table proposals (propositions soumises au vote)
CREATE TABLE IF NOT EXISTS public.proposals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type TEXT CHECK (type IN ('aura_change', 'new_rule', 'rule_update', 'add_member')) NOT NULL,
  target_user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  proposer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  aura_change INTEGER,
  rule_id UUID REFERENCES public.rules(id) ON DELETE SET NULL,
  new_rule_name TEXT,
  new_rule_value INTEGER,
  justification TEXT NOT NULL,
  audio_url TEXT,
  status TEXT CHECK (status IN ('pending', 'accepted', 'rejected')) DEFAULT 'pending' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  resolved_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 days') NOT NULL
);

-- Table votes (votes sur les propositions)
CREATE TABLE IF NOT EXISTS public.votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  proposal_id UUID REFERENCES public.proposals(id) ON DELETE CASCADE NOT NULL,
  voter_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  vote BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  CONSTRAINT unique_vote UNIQUE(proposal_id, voter_id)
);

-- Table aura_history (historique immuable des changements d'aura)
CREATE TABLE IF NOT EXISTS public.aura_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  change_value INTEGER NOT NULL,
  reason TEXT NOT NULL,
  proposal_id UUID REFERENCES public.proposals(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Table notifications (notifications pour les utilisateurs)
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT CHECK (type IN ('new_proposal', 'vote_required', 'proposal_accepted', 'proposal_rejected', 'aura_changed')) NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  read BOOLEAN DEFAULT FALSE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ----------------------------------------------------------------------------
-- 3. INDEXES
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);
CREATE INDEX IF NOT EXISTS idx_profiles_aura_general ON public.profiles(aura_general DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_aura_mensuelle ON public.profiles(aura_mensuelle DESC);

CREATE INDEX IF NOT EXISTS idx_rules_category ON public.rules(category) WHERE is_active = TRUE;

CREATE INDEX IF NOT EXISTS idx_proposals_status ON public.proposals(status);
CREATE INDEX IF NOT EXISTS idx_proposals_created_at ON public.proposals(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_proposals_pending ON public.proposals(status) WHERE status = 'pending';

CREATE INDEX IF NOT EXISTS idx_votes_proposal ON public.votes(proposal_id);
CREATE INDEX IF NOT EXISTS idx_votes_voter ON public.votes(voter_id);

CREATE INDEX IF NOT EXISTS idx_aura_history_user ON public.aura_history(user_id);
CREATE INDEX IF NOT EXISTS idx_aura_history_created_at ON public.aura_history(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id) WHERE read = FALSE;

-- ----------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aura_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Politiques pour profiles
CREATE POLICY "Profiles viewable by authenticated"
  ON public.profiles FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Politiques pour rules
CREATE POLICY "Rules viewable by authenticated"
  ON public.rules FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can create rules"
  ON public.rules FOR INSERT
  WITH CHECK (auth.uid() = created_by);

-- Politiques pour proposals
CREATE POLICY "Proposals viewable by authenticated"
  ON public.proposals FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can create proposals"
  ON public.proposals FOR INSERT
  WITH CHECK (auth.uid() = proposer_id);

-- Politiques pour votes
CREATE POLICY "Votes viewable by authenticated"
  ON public.votes FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can vote"
  ON public.votes FOR INSERT
  WITH CHECK (auth.uid() = voter_id);

CREATE POLICY "Users can delete own votes"
  ON public.votes FOR DELETE
  USING (auth.uid() = voter_id);

-- Politiques pour aura_history
CREATE POLICY "History viewable by authenticated"
  ON public.aura_history FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Politiques pour notifications
CREATE POLICY "Users view own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users update own notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 5. FONCTIONS & TRIGGERS
-- ----------------------------------------------------------------------------

-- Fonction: mise à jour updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Fonction: empêcher l'auto-vote
CREATE OR REPLACE FUNCTION public.prevent_self_vote()
RETURNS TRIGGER AS $$
DECLARE
  v_proposer_id UUID;
BEGIN
  SELECT proposer_id INTO v_proposer_id
  FROM public.proposals
  WHERE id = NEW.proposal_id;
  
  IF NEW.voter_id = v_proposer_id THEN
    RAISE EXCEPTION 'Vous ne pouvez pas voter pour votre propre proposition';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER prevent_self_vote_trigger
  BEFORE INSERT ON public.votes
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_self_vote();

-- Fonction: créer profil automatiquement
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, aura_general, aura_mensuelle)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', 'user_' || SUBSTRING(NEW.id::TEXT FROM 1 FOR 8)),
    100,
    100
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Fonction: compter les votes
CREATE OR REPLACE FUNCTION public.count_votes(proposal_uuid UUID)
RETURNS TABLE(votes_for BIGINT, votes_against BIGINT, votes_total BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*) FILTER (WHERE vote = TRUE) AS votes_for,
    COUNT(*) FILTER (WHERE vote = FALSE) AS votes_against,
    COUNT(*) AS votes_total
  FROM public.votes
  WHERE proposal_id = proposal_uuid;
END;
$$ LANGUAGE plpgsql;

-- Fonction: résoudre une proposition
CREATE OR REPLACE FUNCTION public.resolve_proposal(proposal_uuid UUID)
RETURNS VOID AS $$
DECLARE
  v_proposal RECORD;
  v_votes_for BIGINT;
  v_votes_total BIGINT;
  v_total_members BIGINT;
BEGIN
  SELECT * INTO v_proposal FROM public.proposals 
  WHERE id = proposal_uuid AND status = 'pending';
  
  IF NOT FOUND THEN
    RETURN;
  END IF;
  
  SELECT COUNT(*) FILTER (WHERE vote = TRUE), COUNT(*)
  INTO v_votes_for, v_votes_total
  FROM public.votes
  WHERE proposal_id = proposal_uuid;
  
  SELECT COUNT(*) INTO v_total_members FROM public.profiles;
  
  -- Vérifier si tous ont voté OU majorité atteinte
  IF v_votes_total >= v_total_members OR v_votes_for > (v_total_members / 2.0) THEN
    IF v_votes_for > (v_votes_total / 2.0) THEN
      -- ACCEPTÉ
      UPDATE public.proposals
      SET status = 'accepted', resolved_at = NOW()
      WHERE id = proposal_uuid;
      
      IF v_proposal.type = 'aura_change' THEN
        UPDATE public.profiles
        SET 
          aura_general = aura_general + v_proposal.aura_change,
          aura_mensuelle = aura_mensuelle + v_proposal.aura_change
        WHERE id = v_proposal.target_user_id;
        
        INSERT INTO public.aura_history (user_id, change_value, reason, proposal_id)
        VALUES (v_proposal.target_user_id, v_proposal.aura_change, v_proposal.justification, proposal_uuid);
      ELSIF v_proposal.type = 'new_rule' THEN
        INSERT INTO public.rules (name, aura_value, category, created_by)
        VALUES (
          v_proposal.new_rule_name,
          v_proposal.new_rule_value,
          CASE WHEN v_proposal.new_rule_value > 0 THEN 'popular' ELSE 'sanction' END,
          v_proposal.proposer_id
        );
      END IF;
    ELSE
      -- REJETÉ
      UPDATE public.proposals
      SET status = 'rejected', resolved_at = NOW()
      WHERE id = proposal_uuid;
    END IF;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger: résolution auto après vote
CREATE OR REPLACE FUNCTION public.handle_vote_resolution()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM public.resolve_proposal(NEW.proposal_id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_vote_cast ON public.votes;
CREATE TRIGGER on_vote_cast
  AFTER INSERT ON public.votes
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_vote_resolution();

-- Fonction: créer notification
CREATE OR REPLACE FUNCTION public.create_notification(
  p_user_id UUID,
  p_type TEXT,
  p_title TEXT,
  p_message TEXT,
  p_link TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_notification_id UUID;
BEGIN
  INSERT INTO public.notifications (user_id, type, title, message, link)
  VALUES (p_user_id, p_type, p_title, p_message, p_link)
  RETURNING id INTO v_notification_id;
  
  RETURN v_notification_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger: notifier nouvelle proposition
CREATE OR REPLACE FUNCTION public.notify_new_proposal()
RETURNS TRIGGER AS $$
DECLARE
  v_member RECORD;
BEGIN
  FOR v_member IN SELECT id FROM public.profiles WHERE id != NEW.proposer_id
  LOOP
    PERFORM public.create_notification(
      v_member.id,
      'new_proposal',
      'Nouvelle proposition',
      'Une nouvelle proposition nécessite votre vote',
      '/notifications'
    );
  END LOOP;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_proposal_created ON public.proposals;
CREATE TRIGGER on_proposal_created
  AFTER INSERT ON public.proposals
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_proposal();

-- ----------------------------------------------------------------------------
-- 6. DONNÉES INITIALES
-- ----------------------------------------------------------------------------
INSERT INTO public.rules (name, aura_value, category, is_active) VALUES
  ('Cuisiner pour le groupe', 12, 'popular', TRUE),
  ('Organiser une sortie groupe', 15, 'popular', TRUE),
  ('Aider un membre en difficulté', 10, 'popular', TRUE),
  ('Chanter pour le groupe', 2, 'popular', TRUE),
  ('Partager ses connaissances', 8, 'popular', TRUE),
  ('Faire rire tout le monde', 5, 'popular', TRUE),
  ('Danser en public', -12, 'sanction', TRUE),
  ('Parler mal français', -6, 'sanction', TRUE),
  ('Courir en traversant la route', -72, 'sanction', TRUE),
  ('Arriver en retard sans prévenir', -8, 'sanction', TRUE),
  ('Oublier un anniversaire', -15, 'sanction', TRUE),
  ('Ne pas respecter les horaires', -10, 'sanction', TRUE),
  ('Utiliser son téléphone pendant les repas', -5, 'sanction', TRUE)
ON CONFLICT (name) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 7. VIEWS
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.leaderboard_general AS
SELECT 
  p.id,
  p.username,
  p.avatar_url,
  p.description,
  p.aura_general,
  ROW_NUMBER() OVER (ORDER BY p.aura_general DESC, p.created_at ASC) AS rank
FROM public.profiles p
ORDER BY p.aura_general DESC;

CREATE OR REPLACE VIEW public.leaderboard_monthly AS
SELECT 
  p.id,
  p.username,
  p.avatar_url,
  p.description,
  p.aura_mensuelle,
  ROW_NUMBER() OVER (ORDER BY p.aura_mensuelle DESC, p.created_at ASC) AS rank
FROM public.profiles p
ORDER BY p.aura_mensuelle DESC;

CREATE OR REPLACE VIEW public.proposals_with_stats AS
SELECT 
  p.*,
  COALESCE(v.votes_for, 0) AS votes_for,
  COALESCE(v.votes_total, 0) AS votes_total,
  prof.username AS proposer_username,
  prof.avatar_url AS proposer_avatar,
  target_prof.username AS target_username,
  target_prof.avatar_url AS target_avatar
FROM public.proposals p
LEFT JOIN (
  SELECT 
    proposal_id,
    COUNT(*) FILTER (WHERE vote = TRUE) AS votes_for,
    COUNT(*) AS votes_total
  FROM public.votes
  GROUP BY proposal_id
) v ON p.id = v.proposal_id
LEFT JOIN public.profiles prof ON p.proposer_id = prof.id
LEFT JOIN public.profiles target_prof ON p.target_user_id = target_prof.id;

-- ----------------------------------------------------------------------------
-- VÉRIFICATIONS
-- ----------------------------------------------------------------------------
SELECT 'Setup completed successfully!' AS status;
SELECT COUNT(*) || ' tables created' AS info FROM information_schema.tables WHERE table_schema = 'public';
SELECT COUNT(*) || ' rules inserted' AS info FROM public.rules;


-- Exécutez juste ces 3 lignes :
ALTER VIEW public.leaderboard_general SET (security_invoker = on);
ALTER VIEW public.leaderboard_monthly SET (security_invoker = on);
ALTER VIEW public.proposals_with_stats SET (security_invoker = on);