CREATE TABLE IF NOT EXISTS tickets (
  id bigserial PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  title text NOT NULL,
  body text NOT NULL,
  category text NOT NULL,
  severity text NOT NULL CHECK (severity IN ('low','medium','high','urgent')),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','escalated','solved')),
  likely_cause text NOT NULL,
  repro_steps jsonb NOT NULL DEFAULT '[]',
  fix_sql text,
  doc_ids jsonb NOT NULL DEFAULT '[]',
  draft_reply text NOT NULL,
  escalate_to text,
  rule_hints jsonb NOT NULL DEFAULT '[]',
  model text NOT NULL,
  latency_ms integer NOT NULL
);

CREATE INDEX IF NOT EXISTS tickets_status_created_idx ON tickets (status, created_at DESC);
