-- Stage 1: Notification Foundation

-- 1. Alter notifications table to add required columns
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS priority VARCHAR(20);
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS sms_sent BOOLEAN DEFAULT FALSE;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS sms_sent_at TIMESTAMP;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- 2. Alter notification_preferences to support user/store relationship
-- Drop existing unique constraint on user_id if it exists
DO $$
DECLARE
    constraint_name text;
BEGIN
    SELECT conname INTO constraint_name
    FROM pg_constraint
    WHERE conrelid = 'notification_preferences'::regclass
      AND contype = 'u'
      AND conkey = (
          SELECT array_agg(attnum)
          FROM pg_attribute
          WHERE attrelid = 'notification_preferences'::regclass
            AND attname = 'user_id'
      );

    IF constraint_name IS NOT NULL THEN
        EXECUTE 'ALTER TABLE notification_preferences DROP CONSTRAINT ' || constraint_name;
    END IF;
END $$;

ALTER TABLE notification_preferences ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES stores(id);

-- Add the required specific columns
ALTER TABLE notification_preferences ADD COLUMN IF NOT EXISTS out_of_stock_alerts BOOLEAN DEFAULT TRUE;
ALTER TABLE notification_preferences ADD COLUMN IF NOT EXISTS reorder_alerts BOOLEAN DEFAULT FALSE;

-- Attempt to add unique constraint safely
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'user_store_notif_pref_unique'
    ) THEN
        ALTER TABLE notification_preferences ADD CONSTRAINT user_store_notif_pref_unique UNIQUE(user_id, store_id);
    END IF;
END $$;
