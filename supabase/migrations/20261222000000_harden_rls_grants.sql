-- Harden RLS and grants in schema laschubys (security audit 2026-12-22).
-- All writes go through the BFF with service_role; anon/authenticated only read public content.
BEGIN;

-- H1: privilege escalation through profiles.role
DROP POLICY IF EXISTS lch_profiles_insert ON laschubys.profiles;

-- H2: any authenticated user could update any comment
DROP POLICY IF EXISTS lch_comments_update ON laschubys.comments;
CREATE POLICY lch_comments_update ON laschubys.comments FOR UPDATE
  USING (laschubys.is_admin()) WITH CHECK (laschubys.is_admin());

-- H4: approved donations exposed gateway references to anon
DROP POLICY IF EXISTS lch_donations_select ON laschubys.donations;

-- H3: least-privilege grants
REVOKE ALL ON ALL TABLES IN SCHEMA laschubys FROM anon, authenticated;
GRANT SELECT ON laschubys.blog_posts, laschubys.categories, laschubys.comments,
  laschubys.media_kit_config, laschubys.products, laschubys.social_metrics
  TO anon, authenticated;
GRANT SELECT ON laschubys.profiles TO authenticated;
GRANT UPDATE (username, avatar_url) ON laschubys.profiles TO authenticated;

-- New tables must not be readable by anon by default
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA laschubys REVOKE ALL ON TABLES FROM anon, authenticated;

COMMIT;
