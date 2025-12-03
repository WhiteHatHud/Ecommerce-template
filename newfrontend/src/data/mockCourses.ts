import { Course } from '@/types';
import course1 from '@/assets/courses/course-1.jpg';
import course2 from '@/assets/courses/course-2.jpg';
import course3 from '@/assets/courses/course-3.jpg';
import course4 from '@/assets/courses/course-4.jpg';
import course5 from '@/assets/courses/course-5.jpg';
import course6 from '@/assets/courses/course-6.jpg';
import course7 from '@/assets/courses/course-7.jpg';
import course8 from '@/assets/courses/course-8.jpg';
import course9 from '@/assets/courses/course-9.jpg';

export const mockCourses: Course[] = [
  {
    id: '1',
    title: 'Before You Tie The Knot',
    slug: 'before-you-tie-the-knot',
    description: 'A comprehensive pre-marriage course covering Islamic principles of marriage, communication, conflict resolution, and building a blessed union. This course prepares couples spiritually and practically for their journey together.',
    shortDescription: 'Comprehensive pre-marriage course for Muslim couples.',
    price: 299,
    originalPrice: 399,
    image: course1,
    category: 'courses',
    badge: 'sale',
    featured: true,
    instructor: 'Ustaz Ahmad Rahman',
    duration: '8 hours',
    sessions: 4,
    startDate: '2025-01-15',
    createdAt: '2024-11-01',
    updatedAt: '2024-12-01',
  },
  {
    id: '2',
    title: 'Fiqh of Purification',
    slug: 'fiqh-of-purification',
    description: 'Master the essential rulings of taharah (purification) in Islam. Learn about wudu, ghusl, tayammum, and the various states that affect ritual purity. Practical demonstrations included.',
    shortDescription: 'Essential rulings on taharah (purification) in Islam.',
    price: 149,
    image: course2,
    category: 'essentials',
    featured: true,
    instructor: 'Ustazah Fatimah Zahra',
    duration: '4 hours',
    sessions: 2,
    createdAt: '2024-10-15',
    updatedAt: '2024-11-20',
  },
  {
    id: '3',
    title: 'Understanding the Quran',
    slug: 'understanding-the-quran',
    description: 'A foundational course on Quranic sciences. Learn about the history of revelation, principles of tafsir, and develop a deeper connection with the Book of Allah.',
    shortDescription: 'Foundational course on Quranic sciences and tafsir.',
    price: 199,
    originalPrice: 249,
    image: course3,
    category: 'courses',
    badge: 'limited',
    featured: true,
    instructor: 'Shaykh Ibrahim Hassan',
    duration: '12 hours',
    sessions: 6,
    startDate: '2025-02-01',
    createdAt: '2024-09-01',
    updatedAt: '2024-12-01',
  },
  {
    id: '4',
    title: 'Newborn Aqiqah Package',
    slug: 'newborn-aqiqah-package',
    description: 'Complete aqiqah service for your newborn. Includes slaughter of animal, distribution to the needy, and certificate of completion. A blessed start for your child.',
    shortDescription: 'Complete aqiqah service for newborns.',
    price: 450,
    image: course4,
    category: 'newborn',
    badge: 'free',
    featured: false,
    createdAt: '2024-08-01',
    updatedAt: '2024-11-15',
  },
  {
    id: '5',
    title: 'Sadaqah Jariyah Fund',
    slug: 'sadaqah-jariyah-fund',
    description: 'Contribute to ongoing charitable projects that benefit the community. Your sadaqah jariyah continues to earn rewards even after you pass.',
    shortDescription: 'Ongoing charity for continuous rewards.',
    price: 50,
    image: course5,
    category: 'infaq-waqaf',
    featured: false,
    createdAt: '2024-07-01',
    updatedAt: '2024-10-01',
  },
  {
    id: '6',
    title: 'Islamic Estate Planning',
    slug: 'islamic-estate-planning',
    description: 'Learn how to plan your estate according to Islamic principles of inheritance (faraid). Understand wasiyyah, waqf, and proper distribution of assets.',
    shortDescription: 'Estate planning according to Islamic inheritance law.',
    price: 179,
    image: course6,
    category: 'essentials',
    featured: false,
    instructor: 'Ustaz Muhammad Farhan',
    duration: '6 hours',
    sessions: 3,
    createdAt: '2024-06-01',
    updatedAt: '2024-09-01',
  },
  {
    id: '7',
    title: 'Raising Righteous Children',
    slug: 'raising-righteous-children',
    description: 'A comprehensive parenting course based on Islamic principles. Learn how to nurture faith, character, and resilience in your children from infancy to adolescence.',
    shortDescription: 'Islamic parenting from infancy to adolescence.',
    price: 249,
    originalPrice: 299,
    image: course7,
    category: 'courses',
    badge: 'new',
    featured: true,
    instructor: 'Ustazah Maryam Abdullah',
    duration: '10 hours',
    sessions: 5,
    startDate: '2025-01-20',
    createdAt: '2024-11-15',
    updatedAt: '2024-12-01',
  },
  {
    id: '8',
    title: 'Tahnik & Naming Ceremony',
    slug: 'tahnik-naming-ceremony',
    description: 'Traditional tahnik ceremony with date and honey, combined with a beautiful naming ceremony for your newborn. Includes certificate and dua.',
    shortDescription: 'Traditional tahnik and naming for newborns.',
    price: 150,
    image: course8,
    category: 'newborn',
    featured: false,
    createdAt: '2024-05-01',
    updatedAt: '2024-08-01',
  },
  {
    id: '9',
    title: 'Mosque Building Fund',
    slug: 'mosque-building-fund',
    description: 'Contribute to the construction of mosques in underserved communities. Be part of establishing houses of worship that will serve generations.',
    shortDescription: 'Help build mosques in underserved areas.',
    price: 100,
    image: course9,
    category: 'infaq-waqaf',
    featured: false,
    createdAt: '2024-04-01',
    updatedAt: '2024-07-01',
  },
];

export const getFeaturedCourses = () => mockCourses.filter((c) => c.featured);

export const getCourseById = (id: string) => mockCourses.find((c) => c.id === id);

export const getCoursesByCategory = (category: string) => 
  category === 'all' ? mockCourses : mockCourses.filter((c) => c.category === category);

export const getRelatedCourses = (courseId: string, limit = 3) => {
  const course = getCourseById(courseId);
  if (!course) return [];
  return mockCourses
    .filter((c) => c.id !== courseId && c.category === course.category)
    .slice(0, limit);
};
