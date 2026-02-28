CREATE TABLE IF NOT EXISTS user_quotas (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  free_messages_used INTEGER NOT NULL DEFAULT 0,
  free_messages_limit INTEGER NOT NULL DEFAULT 3,
  current_month VARCHAR(7) NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_user_quotas_user_id ON user_quotas(user_id);
