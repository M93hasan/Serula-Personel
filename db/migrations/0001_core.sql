PRAGMA foreign_keys = ON;
CREATE TABLE companies(id TEXT PRIMARY KEY NOT NULL) STRICT;
CREATE TABLE stores(
  company TEXT REFERENCES companies NOT NULL, id TEXT NOT NULL, name TEXT NOT NULL,
  lat REAL CHECK(lat BETWEEN -90 AND 90), lon REAL CHECK(lon BETWEEN -180 AND 180),
  radius REAL NOT NULL DEFAULT 50 CHECK(radius>0),
  verified INTEGER NOT NULL DEFAULT 0 CHECK(verified IN (0,1)),
  CHECK(verified=0 OR (lat IS NOT NULL AND lon IS NOT NULL)),
  PRIMARY KEY(company,id)
) STRICT;
CREATE TABLE people(
  company TEXT REFERENCES companies NOT NULL, id TEXT NOT NULL, name TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('employee','manager','owner')),
  active INTEGER NOT NULL DEFAULT 1, payroll INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(company,id)
) STRICT;
CREATE TABLE assignments(
  company TEXT NOT NULL, person TEXT NOT NULL, store TEXT NOT NULL,
  starts INTEGER NOT NULL, ends INTEGER NOT NULL CHECK(ends>starts),
  PRIMARY KEY(company,person,store,starts),
  FOREIGN KEY(company,person) REFERENCES people,
  FOREIGN KEY(company,store) REFERENCES stores
) STRICT;
CREATE TABLE events(
  seq INTEGER PRIMARY KEY, company TEXT NOT NULL, person TEXT NOT NULL, store TEXT NOT NULL,
  action TEXT NOT NULL CHECK(action IN ('start','pause','resume','end')),
  at INTEGER NOT NULL, recorded INTEGER NOT NULL, actor TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY(company,person) REFERENCES people,
  FOREIGN KEY(company,actor) REFERENCES people,
  FOREIGN KEY(company,store) REFERENCES stores,
  UNIQUE(company,person,at)
) STRICT;
CREATE TABLE corrections(
  id INTEGER PRIMARY KEY, company TEXT NOT NULL, person TEXT NOT NULL, store TEXT NOT NULL,
  last_seq INTEGER NOT NULL REFERENCES events, superseded INTEGER REFERENCES events, proposed INTEGER NOT NULL,
  reason TEXT NOT NULL, requested INTEGER NOT NULL, approved_event INTEGER UNIQUE REFERENCES events,
  FOREIGN KEY(company,person) REFERENCES people,
  FOREIGN KEY(company,store) REFERENCES stores
) STRICT;
CREATE UNIQUE INDEX pending ON corrections(company,person,last_seq) WHERE approved_event IS NULL;
CREATE TABLE locks(
  company TEXT REFERENCES companies NOT NULL, month TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(company,month)
) STRICT;
CREATE TABLE receipts(
  company TEXT NOT NULL, actor TEXT NOT NULL, key TEXT NOT NULL, fingerprint TEXT NOT NULL,
  result TEXT NOT NULL, PRIMARY KEY(company,actor,key),
  FOREIGN KEY(company,actor) REFERENCES people
) STRICT;
CREATE TABLE shifts(
  company TEXT NOT NULL, person TEXT NOT NULL, store TEXT NOT NULL,
  starts INTEGER NOT NULL, ends INTEGER NOT NULL CHECK(ends>starts),
  PRIMARY KEY(company,person,starts),
  FOREIGN KEY(company,person) REFERENCES people,
  FOREIGN KEY(company,store) REFERENCES stores
) STRICT;
