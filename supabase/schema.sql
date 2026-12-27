-- Run once in Supabase > SQL Editor.
-- Row-level security is on and this file adds no policies, so the public API key can't
-- read or write anything here. Only the server, using the service role key, can.
-- If these tables already existed, delete their old policies in Authentication > Policies.

CREATE TABLE IF NOT EXISTS public.assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
  answers JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- For a database made with the first version of this app
ALTER TABLE public.assessments ADD COLUMN IF NOT EXISTS name TEXT NOT NULL DEFAULT '';
CREATE INDEX IF NOT EXISTS assessments_created_at ON public.assessments (created_at DESC);

CREATE TABLE IF NOT EXISTS public.subscribers (
  email TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;
