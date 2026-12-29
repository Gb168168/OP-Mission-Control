CREATE TABLE mission_roles (
  code TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL UNIQUE,
  CHECK ((code='super_admin' AND name='最高管理者')
      OR (code='core_admin' AND name='核心管理者')
      OR (code='staff' AND name='正式人員')
      OR (code='trainee' AND name='新人'))
);
INSERT INTO mission_roles VALUES ('super_admin','最高管理者'),('core_admin','核心管理者'),('staff','正式人員'),('trainee','新人');

CREATE TABLE mission_members (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 80),
  role TEXT NOT NULL REFERENCES mission_roles(code),
  mentor TEXT REFERENCES mission_members(id),
  revision INTEGER NOT NULL DEFAULT 0,
  CHECK(mentor IS NULL OR (role='trainee' AND mentor<>id))
);
CREATE INDEX mission_mentor ON mission_members(mentor);
CREATE TRIGGER valid_mentor_insert BEFORE INSERT ON mission_members
WHEN NEW.mentor IS NOT NULL AND NOT EXISTS(SELECT 1 FROM mission_members WHERE id=NEW.mentor AND role='staff')
BEGIN SELECT RAISE(ABORT,'invalid mentor'); END;
CREATE TRIGGER valid_mentor_update BEFORE UPDATE ON mission_members
WHEN (NEW.mentor IS NOT NULL AND NOT EXISTS(SELECT 1 FROM mission_members WHERE id=NEW.mentor AND role='staff'))
 OR (NEW.role<>'staff' AND EXISTS(SELECT 1 FROM mission_members WHERE mentor=OLD.id))
BEGIN SELECT RAISE(ABORT,'invalid mentor'); END;
UPDATE mission_meta SET schema_version=2 WHERE id=1 AND schema_version=1;
