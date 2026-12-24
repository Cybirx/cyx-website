CREATE TABLE requests (
  id INTEGER PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  lang TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  details TEXT NOT NULL, -- every answer with its label, as JSON
  emailed_at TEXT        -- empty until the email has gone out
);
