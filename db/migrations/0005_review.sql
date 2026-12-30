CREATE TABLE amendments(
 id INTEGER PRIMARY KEY,company TEXT NOT NULL,person TEXT NOT NULL,store TEXT NOT NULL,
 starts INTEGER NOT NULL,ends INTEGER NOT NULL CHECK(ends>starts),kind TEXT NOT NULL,
 reason TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'pending',reviewer TEXT,decision TEXT,
 FOREIGN KEY(company,person) REFERENCES people,FOREIGN KEY(company,store) REFERENCES stores,
 FOREIGN KEY(company,reviewer) REFERENCES people
) STRICT;
CREATE UNIQUE INDEX pending_amendment ON amendments(company,person,starts) WHERE status='pending';
CREATE TABLE period_snapshots(
 company TEXT NOT NULL,month TEXT NOT NULL,revision INTEGER NOT NULL,actor TEXT NOT NULL,
 created INTEGER NOT NULL,summary TEXT NOT NULL,
 PRIMARY KEY(company,month,revision), FOREIGN KEY(company,month) REFERENCES locks,
 FOREIGN KEY(company,actor) REFERENCES people
) STRICT;
