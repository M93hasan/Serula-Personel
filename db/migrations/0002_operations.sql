ALTER TABLE companies ADD COLUMN name TEXT;
ALTER TABLE companies ADD COLUMN currency TEXT;
ALTER TABLE companies ADD COLUMN rest_minutes INTEGER NOT NULL DEFAULT 0;
ALTER TABLE stores ADD COLUMN active INTEGER NOT NULL DEFAULT 1;
ALTER TABLE stores ADD COLUMN address TEXT;
ALTER TABLE stores ADD COLUMN map TEXT;
ALTER TABLE stores ADD COLUMN hours TEXT;
ALTER TABLE stores ADD COLUMN minimum INTEGER NOT NULL DEFAULT 1;
ALTER TABLE stores ADD COLUMN accuracy REAL NOT NULL DEFAULT 30;
ALTER TABLE stores ADD COLUMN age INTEGER NOT NULL DEFAULT 60000;
ALTER TABLE people ADD COLUMN profile TEXT;
ALTER TABLE people ADD COLUMN weekly INTEGER;
ALTER TABLE people ADD COLUMN daily INTEGER;
ALTER TABLE people ADD COLUMN allowance INTEGER;
ALTER TABLE shifts ADD COLUMN state TEXT NOT NULL DEFAULT 'published' CHECK(state IN ('draft','published','cancelled'));
ALTER TABLE corrections ADD COLUMN rejected TEXT;
DROP INDEX pending;
CREATE UNIQUE INDEX pending ON corrections(company,person,last_seq) WHERE approved_event IS NULL AND rejected IS NULL;
CREATE TABLE accounts(
 company TEXT NOT NULL, person TEXT NOT NULL, email TEXT NOT NULL, password TEXT,
 failures INTEGER NOT NULL DEFAULT 0, blocked INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(company,person), UNIQUE(company,email), FOREIGN KEY(company,person) REFERENCES people
) STRICT;
CREATE TABLE sessions(
 digest TEXT PRIMARY KEY, company TEXT NOT NULL, person TEXT NOT NULL,
 created INTEGER NOT NULL, expires INTEGER NOT NULL, device TEXT NOT NULL,
 FOREIGN KEY(company,person) REFERENCES accounts
) STRICT;
CREATE INDEX sessions_person ON sessions(company,person);
CREATE TABLE tickets(
 digest TEXT PRIMARY KEY, company TEXT NOT NULL, person TEXT NOT NULL, expires INTEGER NOT NULL,
 UNIQUE(company,person), FOREIGN KEY(company,person) REFERENCES accounts
) STRICT;
CREATE TABLE audit(
 id INTEGER PRIMARY KEY, company TEXT NOT NULL, actor TEXT NOT NULL, store TEXT,
 at INTEGER NOT NULL, operation TEXT NOT NULL, details TEXT NOT NULL,
 FOREIGN KEY(company,actor) REFERENCES people
) STRICT;
CREATE TABLE requests(
 id INTEGER PRIMARY KEY, company TEXT NOT NULL, person TEXT NOT NULL, store TEXT NOT NULL,
 kind TEXT NOT NULL, starts INTEGER NOT NULL, ends INTEGER NOT NULL CHECK(ends>starts),
 status TEXT NOT NULL DEFAULT 'pending', reason TEXT NOT NULL, decision TEXT, reviewer TEXT,
 FOREIGN KEY(company,person) REFERENCES people, FOREIGN KEY(company,store) REFERENCES stores,
 FOREIGN KEY(company,reviewer) REFERENCES people
) STRICT;
CREATE INDEX requests_range ON requests(company,person,status,starts,ends);
CREATE TABLE holidays(
 id INTEGER PRIMARY KEY, company TEXT NOT NULL REFERENCES companies, store TEXT, name TEXT NOT NULL,
 kind TEXT NOT NULL, starts INTEGER NOT NULL, ends INTEGER NOT NULL CHECK(ends>starts),
 FOREIGN KEY(company,store) REFERENCES stores
) STRICT;
CREATE TABLE notices(
 id INTEGER PRIMARY KEY, company TEXT NOT NULL, person TEXT NOT NULL, at INTEGER NOT NULL,
 message TEXT NOT NULL, seen INTEGER, FOREIGN KEY(company,person) REFERENCES people
) STRICT;
CREATE INDEX inbox ON notices(company,person,at);
CREATE INDEX event_store ON events(company,store,at);
CREATE INDEX shift_store ON shifts(company,store,starts);
CREATE INDEX assignment_store ON assignments(company,store,starts);
