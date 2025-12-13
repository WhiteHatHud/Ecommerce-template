import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { Plus } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { CourseGrid } from '@/components/course/CourseGrid';
import { CourseSidebar } from '@/components/course/CourseSidebar';
import { SortDropdown } from '@/components/course/SortDropdown';
import { Button } from '@/components/ui/button';
import { DeleteCourseDialog } from '@/components/admin/DeleteCourseDialog';
import { useToast } from '@/hooks/use-toast';
import { coursesApi, adminApi } from '@/services/api';
import api from '@/services/api';
import { CourseCategory, SortOption, Course } from '@/types';
import { mapBackendCourse } from '@/utils/courseMapper';

export default function Courses() {
  const [selectedCategory, setSelectedCategory] = useState<CourseCategory | 'all'>('all');
  const [sortOption, setSortOption] = useState<SortOption>('name-asc');
  const [isAdmin, setIsAdmin] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { isSignedIn } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check if user is admin
  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!isSignedIn) {
        setIsAdmin(false);
        return;
      }

      try {
        const response = await api.get('/api/user/me');
        console.log('[Courses Admin Check] Response:', response.data);
        console.log('[Courses Admin Check] Is admin?', response.data?.role === 'admin');
        setIsAdmin(response.data?.role === 'admin');
      } catch (error) {
        console.error('[Courses Admin Check] Error:', error);
        setIsAdmin(false);
      }
    };

    checkAdminStatus();
  }, [isSignedIn]);

  // Fetch courses from API
  const { data: coursesResponse, isLoading, error } = useQuery({
    queryKey: ['courses'],
    queryFn: async () => {
      const response = await coursesApi.getAll();
      return response.data;
    },
  });

  // Map backend courses to frontend format
  const allCourses: Course[] = coursesResponse?.map(mapBackendCourse) || [];

  // Filter and sort courses
  const getFilteredCourses = (): Course[] => {
    // Filter by category
    let filtered = selectedCategory === 'all'
      ? allCourses
      : allCourses.filter(course => course.category === selectedCategory);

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
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        break;
    }

    return filtered;
  };

  const filteredCourses = getFilteredCourses();

  // Handle delete course
  const handleDeleteClick = (courseId: string) => {
    const course = allCourses.find(c => c.id === courseId);
    if (course) {
      setCourseToDelete(course);
      setDeleteDialogOpen(true);
    }
  };

  const handleDeleteConfirm = async (password: string) => {
    if (!courseToDelete) return;

    setIsDeleting(true);
    try {
      // Note: Backend requires admin authentication, not password
      // The password is just for double confirmation on frontend
      await adminApi.deleteCourse(courseToDelete.id);

      toast({
        title: "Success!",
        description: `Course "${courseToDelete.title}" has been deleted.`,
      });

      // Refresh courses list
      queryClient.invalidateQueries({ queryKey: ['courses'] });

      // Close dialog
      setDeleteDialogOpen(false);
      setCourseToDelete(null);
    } catch (error: any) {
      console.error('Error deleting course:', error);

      let errorMessage = 'Failed to delete course';
      if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.message) {
        errorMessage = error.message;
      }

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Show loading state
  if (isLoading) {
    return (
      <Layout>
        <div className="bg-background min-h-screen">
          <div className="container-wide section-spacing">
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading courses...</p>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // Show error state
  if (error) {
    return (
      <Layout>
        <div className="bg-background min-h-screen">
          <div className="container-wide section-spacing">
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <p className="text-destructive mb-4">Error loading courses</p>
                <p className="text-muted-foreground">{(error as Error).message}</p>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="bg-background min-h-screen">
        <div className="container-wide section-spacing">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div className="flex items-center gap-4">
              <h1 className="font-display text-3xl md:text-4xl text-foreground">
                {selectedCategory === 'all' ? 'All Courses' : selectedCategory.replace('-', ' & ')}
              </h1>
              {/* Admin Add Course Button */}
              {isSignedIn && isAdmin && (
                <Link to="/admin">
                  <Button variant="outline" size="sm" className="tracking-widest gap-2">
                    <Plus className="h-4 w-4" />
                    ADD COURSE
                  </Button>
                </Link>
              )}
            </div>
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
              {filteredCourses.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No courses found in this category.</p>
                </div>
              ) : (
                <CourseGrid
                  courses={filteredCourses}
                  columns={3}
                  isAdmin={isAdmin}
                  onDelete={handleDeleteClick}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {courseToDelete && (
        <DeleteCourseDialog
          open={deleteDialogOpen}
          onOpenChange={setDeleteDialogOpen}
          onConfirm={handleDeleteConfirm}
          courseName={courseToDelete.title}
          isDeleting={isDeleting}
        />
      )}
    </Layout>
  );
}
