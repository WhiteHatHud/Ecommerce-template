import { useState, useCallback, useMemo } from 'react';
import { mockCourses } from '@/data/mockCourses';
import { Course } from '@/types';

export function useSearch() {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const results = useMemo<Course[]>(() => {
    if (!query.trim()) return [];
    
    const searchTerm = query.toLowerCase();
    return mockCourses.filter(
      (course) =>
        course.title.toLowerCase().includes(searchTerm) ||
        course.shortDescription.toLowerCase().includes(searchTerm) ||
        course.category.toLowerCase().includes(searchTerm)
    ).slice(0, 5);
  }, [query]);

  const handleSearch = useCallback((value: string) => {
    setQuery(value);
  }, []);

  const clearSearch = useCallback(() => {
    setQuery('');
    setIsOpen(false);
  }, []);

  const toggleSearch = useCallback(() => {
    setIsOpen((prev) => !prev);
    if (!isOpen) {
      setQuery('');
    }
  }, [isOpen]);

  return {
    query,
    results,
    isOpen,
    setIsOpen,
    handleSearch,
    clearSearch,
    toggleSearch,
  };
}
