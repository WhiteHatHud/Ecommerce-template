import { Course, CourseCategory } from '@/types';

/**
 * Maps backend course data to frontend Course type
 */
export const mapBackendCourse = (backendCourse: any): Course => {
  // Map tags to category (first tag as category, fallback to 'courses')
  const category = backendCourse.tags?.[0] as CourseCategory || 'courses';

  // Determine badge based on status and tags
  let badge: 'sale' | 'limited' | 'free' | 'new' | undefined;
  if (backendCourse.is_free || backendCourse.price_cents === 0) {
    badge = 'free';
  } else if (backendCourse.tags?.includes('new')) {
    badge = 'new';
  } else if (backendCourse.tags?.includes('limited')) {
    badge = 'limited';
  }

  return {
    id: backendCourse.id,
    title: backendCourse.title,
    slug: backendCourse.slug,
    description: backendCourse.description || '',
    shortDescription: backendCourse.hero_description || backendCourse.description?.substring(0, 150) || '',
    price: backendCourse.price_cents / 100, // Convert cents to dollars
    originalPrice: undefined, // Backend doesn't track original price yet
    image: backendCourse.thumbnail_url || '/placeholder-course.jpg',
    category: category,
    badge: badge,
    featured: backendCourse.is_featured || false,
    instructor: undefined, // Backend doesn't have instructor field yet
    duration: backendCourse.type, // Use type as duration placeholder
    sessions: undefined, // Will need to fetch sessions separately
    startDate: undefined, // Backend doesn't have start date on course
    createdAt: backendCourse.created_at,
    updatedAt: backendCourse.updated_at,
  };
};
