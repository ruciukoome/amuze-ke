-- Add activity_detail content type for hero slide detail pages
-- This allows marketers to create rich detail pages for each hero slide activity

-- The content_type enum already supports extensibility via the existing content_items table
-- We'll use 'activity_detail' as a new content_type value

-- Add comment to document the new content type usage
COMMENT ON TABLE content_items IS 'Stores all CMS content including pages, posts, hero slides, and activity detail pages. Use content_type to distinguish between different content types.';

-- No schema changes needed - the existing content_items table structure supports this
-- Activity details will use:
-- - title: Activity name
-- - slug: URL-friendly identifier
-- - content: Rich text content (main description)
-- - content_type: 'activity_detail'
-- - status: 'draft' or 'published'
-- - metadata: JSON containing:
--   - featured_image: URL to main image
--   - gallery_images: Array of image URLs
--   - linked_hero_slide_id: Reference to hero slide
--   - meta_title: SEO title
--   - meta_description: SEO description

-- Example usage for future reference:
-- INSERT INTO content_items (title, slug, content, content_type, status, metadata)
-- VALUES (
--   'Mountain Biking Adventure',
--   'mountain-biking',
--   '<rich text content here>',
--   'activity_detail',
--   'published',
--   '{"featured_image": "url", "linked_hero_slide_id": "uuid", "meta_title": "Mountain Biking | Amuse Bush Camp"}'::jsonb
-- );
