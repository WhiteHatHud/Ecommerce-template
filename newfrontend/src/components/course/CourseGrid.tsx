import { Course } from '@/types';
import { CourseCard } from './CourseCard';
import { cn } from '@/lib/utils';

interface CourseGridProps {
  courses: Course[];
  columns?: 2 | 3 | 4;
  className?: string;
  isAdmin?: boolean;
  onDelete?: (courseId: string) => void;
}

export function CourseGrid({ courses, columns = 3, className, isAdmin = false, onDelete }: CourseGridProps) {
  const gridCols = {
    2: 'md:grid-cols-2',
    3: 'md:grid-cols-2 lg:grid-cols-3',
    4: 'md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  };

  if (courses.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No courses found.</p>
      </div>
    );
  }

  return (
    <div className={cn('grid grid-cols-1 gap-6', gridCols[columns], className)}>
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} isAdmin={isAdmin} onDelete={onDelete} />
      ))}
    </div>
  );
}
