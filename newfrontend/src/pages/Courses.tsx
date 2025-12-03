import { useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { CourseGrid } from '@/components/course/CourseGrid';
import { CourseSidebar } from '@/components/course/CourseSidebar';
import { SortDropdown } from '@/components/course/SortDropdown';
import { mockCourses, getCoursesByCategory } from '@/data/mockCourses';
import { CourseCategory, SortOption, Course } from '@/types';

export default function Courses() {
  const [selectedCategory, setSelectedCategory] = useState<CourseCategory | 'all'>('all');
  const [sortOption, setSortOption] = useState<SortOption>('name-asc');

  // Filter and sort courses
  const getFilteredCourses = (): Course[] => {
    let filtered = getCoursesByCategory(selectedCategory);

    // Sort
    switch (sortOption) {
      case 'name-asc':
        filtered = [...filtered].sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'name-desc':
        filtered = [...filtered].sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'price-asc':
        filtered = [...filtered].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered = [...filtered].sort((a, b) => b.price - a.price);
        break;
      case 'date-asc':
        filtered = [...filtered].sort((a, b) => 
          new Date(a.startDate || a.createdAt).getTime() - 
          new Date(b.startDate || b.createdAt).getTime()
        );
        break;
    }

    return filtered;
  };

  const filteredCourses = getFilteredCourses();

  return (
    <Layout>
      <div className="bg-background min-h-screen">
        <div className="container-wide section-spacing">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <h1 className="font-display text-3xl md:text-4xl text-foreground">
              {selectedCategory === 'all' ? 'All' : selectedCategory.replace('-', ' & ')}
            </h1>
            <SortDropdown value={sortOption} onChange={setSortOption} />
          </div>

          {/* Main content */}
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar */}
            <CourseSidebar
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
            />

            {/* Course grid */}
            <div className="flex-1">
              <CourseGrid courses={filteredCourses} columns={3} />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
