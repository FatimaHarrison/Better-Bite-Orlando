-- Better Bite Orlando
-- Migration 002: User account preferences
-- Date: November 28, 2026
-- Related PR: #133
--
-- Add preference fields and enforce one preference
-- record per user.

ALTER TABLE user_preferences
    ADD COLUMN is_organic TINYINT(1) DEFAULT 0
        AFTER is_gluten_free,
    ADD COLUMN is_low_carb TINYINT(1) DEFAULT 0
        AFTER is_high_protein,
    ADD COLUMN local_food_events TINYINT(1) DEFAULT 0
        AFTER recipe_recommendations,
    ADD CONSTRAINT user_preferences_unique_user
        UNIQUE (user_id);

-- The unique index now supports the foreign key.
ALTER TABLE user_preferences
    DROP INDEX user_id;