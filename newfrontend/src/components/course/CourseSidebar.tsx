import { CourseCategory } from '@/types';
import { cn } from '@/lib/utils';

interface CourseSidebarProps {
  selectedCategory: CourseCategory | 'all';
  onCategoryChange: (category: CourseCategory | 'all') => void;
}

const categories: { value: CourseCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'courses', label: 'Courses' },
  { value: 'essentials', label: 'Essentials' },
  { value: 'infaq-waqaf', label: 'Infaq & Waqaf' },
  { value: 'newborn', label: 'Newborn Services' },
];

export function CourseSidebar({ selectedCategory, onCategoryChange }: CourseSidebarProps) {
  return (
    <aside className="w-full lg:w-56 flex-shrink-0">
      <nav className="space-y-1">
        {categories.map((category) => (
          <button
            key={category.value}
            onClick={() => onCategoryChange(category.value)}
            className={cn(
              'block w-full text-left px-4 py-2.5 text-sm font-medium rounded-md transition-colors',
              selectedCategory === category.value
                ? 'bg-primary text-primary-foreground'
                : 'text-foreground/70 hover:text-foreground hover:bg-secondary/50'
            )}
          >
            {category.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
