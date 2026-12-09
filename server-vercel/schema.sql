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

-- And the function's own role needs the table. Supabase usually grants
-- this automatically for tables made in the SQL editor; when it does not,
-- every request fails with 42501 "permission denied for table" and the
-- cause is in no way obvious from the app. Harmless to run when the grant
-- is already there.
grant all on table public.reading_coach_blobs to service_role;
