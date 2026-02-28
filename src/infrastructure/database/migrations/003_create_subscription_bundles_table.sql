CREATE TYPE bundle_tier AS ENUM ('BASIC', 'PRO', 'ENTERPRISE');

CREATE TABLE IF NOT EXISTS subscription_bundles (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tier bundle_tier NOT NULL,
  total_responses INTEGER NOT NULL,
  remaining_responses INTEGER NOT NULL,
  purchased_at TIMESTAMP NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMP,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_subscription_bundles_user_id ON subscription_bundles(user_id);
CREATE INDEX idx_subscription_bundles_active ON subscription_bundles(user_id, is_active) WHERE is_active = TRUE;
