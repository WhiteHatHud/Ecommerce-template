import { create } from 'zustand';
import { Course, CourseCategory, SortOption } from '@/types';

interface CourseState {
  courses: Course[];
  featuredCourses: Course[];
  selectedCourse: Course | null;
  isLoading: boolean;
  error: string | null;
  
  // Filters
  selectedCategory: CourseCategory | 'all';
  sortOption: SortOption;
  searchQuery: string;
  
  // Actions
  setCourses: (courses: Course[]) => void;
  setFeaturedCourses: (courses: Course[]) => void;
  setSelectedCourse: (course: Course | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setCategory: (category: CourseCategory | 'all') => void;
  setSortOption: (option: SortOption) => void;
  setSearchQuery: (query: string) => void;
  
  // Computed
  getFilteredCourses: () => Course[];
}

export const useCourseStore = create<CourseState>()((set, get) => ({
  courses: [],
  featuredCourses: [],
  selectedCourse: null,
  isLoading: false,
  error: null,
  selectedCategory: 'all',
  sortOption: 'name-asc',
  searchQuery: '',

  setCourses: (courses) => {
    set({ courses });
  },

  setFeaturedCourses: (featuredCourses) => {
    set({ featuredCourses });
  },

  setSelectedCourse: (selectedCourse) => {
    set({ selectedCourse });
  },

  setLoading: (isLoading) => {
    set({ isLoading });
  },

  setError: (error) => {
    set({ error });
  },

  setCategory: (selectedCategory) => {
    set({ selectedCategory });
  },

  setSortOption: (sortOption) => {
    set({ sortOption });
  },

  setSearchQuery: (searchQuery) => {
    set({ searchQuery });
  },

  getFilteredCourses: () => {
    const { courses, selectedCategory, sortOption, searchQuery } = get();
    
    let filtered = [...courses];
    
    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter((c) => c.category === selectedCategory);
    }
    
    // Filter by search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.title.toLowerCase().includes(query) ||
          c.description.toLowerCase().includes(query)
      );
    }
    
    // Sort
    switch (sortOption) {
      case 'name-asc':
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'name-desc':
        filtered.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'date-asc':
        filtered.sort((a, b) => 
          new Date(a.startDate || a.createdAt).getTime() - 
          new Date(b.startDate || b.createdAt).getTime()
        );
        break;
    }
    
    return filtered;
  },
}));
