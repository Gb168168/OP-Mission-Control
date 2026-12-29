CREATE TABLE mission_meta (
  id INTEGER PRIMARY KEY CHECK(id = 1),
  project TEXT NOT NULL CHECK(project = 'op-mission-control'),
  environment TEXT NOT NULL CHECK(environment = 'training'),
  schema_version INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO mission_meta(id,project,environment,schema_version)
VALUES (1,'op-mission-control','training',1);
