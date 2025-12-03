-- Add hero and thumbnail fields to courses table
-- Run this after 001_initial_schema.sql

ALTER TABLE courses
ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS hero_title TEXT,
ADD COLUMN IF NOT EXISTS hero_description TEXT,
ADD COLUMN IF NOT EXISTS thumbnail_url TEXT;

-- Create index for featured courses
CREATE INDEX IF NOT EXISTS idx_courses_is_featured ON courses(is_featured) WHERE is_featured = TRUE;

-- Update sample data to include featured course
UPDATE courses
SET is_featured = TRUE,
    hero_title = 'Master Python Programming',
    hero_description = 'Learn Python from scratch with hands-on projects and real-world applications',
    thumbnail_url = 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800'
WHERE slug = 'intro-python';
