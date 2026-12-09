-- One row per family. `body` is AES-GCM ciphertext the server cannot read.
CREATE TABLE IF NOT EXISTS blobs (
  id      TEXT PRIMARY KEY,   -- hex SHA-256 of the family code
  body    TEXT NOT NULL,      -- base64( iv || ciphertext )
  updated INTEGER NOT NULL    -- ms since epoch, set by the server
);
