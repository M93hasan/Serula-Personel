ALTER TABLE events ADD COLUMN edge_id TEXT;
CREATE UNIQUE INDEX edge_id ON events(edge_id) WHERE edge_id IS NOT NULL;
CREATE TABLE edge_events(
 company TEXT NOT NULL, actor TEXT NOT NULL, key TEXT NOT NULL,
 fingerprint TEXT NOT NULL, seq INTEGER NOT NULL UNIQUE REFERENCES events,
 PRIMARY KEY(company,actor,key), FOREIGN KEY(company,actor) REFERENCES people
) STRICT;
CREATE TABLE documents(
 id TEXT PRIMARY KEY, company TEXT NOT NULL, person TEXT NOT NULL, mime TEXT NOT NULL,
 bytes INTEGER NOT NULL, created INTEGER NOT NULL, actor TEXT NOT NULL,
 FOREIGN KEY(company,person) REFERENCES people, FOREIGN KEY(company,actor) REFERENCES people
) STRICT;
CREATE INDEX document_person ON documents(company,person);
