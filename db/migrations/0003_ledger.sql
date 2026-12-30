CREATE TABLE ledger(
 id INTEGER PRIMARY KEY, company TEXT NOT NULL, person TEXT NOT NULL, store TEXT NOT NULL,
 month TEXT NOT NULL, kind TEXT NOT NULL, currency TEXT NOT NULL, scale INTEGER NOT NULL,
 units INTEGER NOT NULL, reference TEXT NOT NULL, at INTEGER NOT NULL, actor TEXT NOT NULL,
 method TEXT NOT NULL, reversal INTEGER UNIQUE REFERENCES ledger, note TEXT,
 UNIQUE(company,reference), FOREIGN KEY(company,person) REFERENCES people,
 FOREIGN KEY(company,actor) REFERENCES people, FOREIGN KEY(company,store) REFERENCES stores
) STRICT;
CREATE INDEX balances ON ledger(company,person,store,month);
CREATE UNIQUE INDEX one_salary ON ledger(company,person,store,month) WHERE kind='payroll' AND reversal IS NULL;
CREATE TABLE swaps(
 id INTEGER PRIMARY KEY, company TEXT NOT NULL, store TEXT NOT NULL, person TEXT NOT NULL,
 other TEXT NOT NULL, starts INTEGER NOT NULL, ends INTEGER NOT NULL,
 other_start INTEGER NOT NULL, other_end INTEGER NOT NULL, status TEXT NOT NULL,
 FOREIGN KEY(company,person) REFERENCES people, FOREIGN KEY(company,other) REFERENCES people,
 FOREIGN KEY(company,store) REFERENCES stores
) STRICT;
CREATE TABLE announcements(
 id INTEGER PRIMARY KEY, company TEXT NOT NULL, actor TEXT NOT NULL, store TEXT, person TEXT,
 message TEXT NOT NULL, publish INTEGER NOT NULL, archived INTEGER NOT NULL DEFAULT 0,
 FOREIGN KEY(company,actor) REFERENCES people, FOREIGN KEY(company,store) REFERENCES stores,
 FOREIGN KEY(company,person) REFERENCES people
) STRICT;
CREATE TABLE seen(
 company TEXT NOT NULL, person TEXT NOT NULL, announcement INTEGER NOT NULL REFERENCES announcements,
 at INTEGER NOT NULL, PRIMARY KEY(company,person,announcement), FOREIGN KEY(company,person) REFERENCES people
) STRICT;
