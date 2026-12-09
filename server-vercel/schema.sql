-- One row per family. `body` is AES-GCM ciphertext the server cannot read.
-- Safe to add to an existing Supabase project; the name is prefixed so it
-- cannot collide with anything already in there.
create table if not exists reading_coach_blobs (
  id      text primary key,     -- hex SHA-256 of the family code
  body    text not null,        -- base64( iv || ciphertext )
  updated bigint not null       -- ms since epoch, set by the server
);

-- Reached only through the serverless function, which holds the service
-- key. RLS on with no policies means the anon key can read nothing.
alter table reading_coach_blobs enable row level security;
