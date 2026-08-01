-- DropTable
DROP TABLE IF EXISTS "TeamMember";

-- Strip removed homepage sections from SiteContent JSON
UPDATE "SiteContent"
SET data = data - 'causes' - 'ourTeam' - 'activity';
