import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Course } from '@/types';
import { formatCurrency } from '@/utils/formatters';
import { useCartStore } from '@/store/cartStore';
import { cn } from '@/lib/utils';

interface CourseCardProps {
  course: Course;
  variant?: 'default' | 'compact';
}

const badgeStyles = {
  sale: 'badge-sale',
  limited: 'badge-limited',
  free: 'badge-free',
  new: 'bg-primary text-primary-foreground',
};

const badgeLabels = {
  sale: 'Sale',
  limited: 'Limited Edition',
  free: 'Free Shipping',
  new: 'New',
};

export function CourseCard({ course, variant = 'default' }: CourseCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const isCompact = variant === 'compact';

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(course, 1);
    console.log('Added to cart:', course.title);
  };

  return (
    <div className={cn(
      'group bg-card rounded-lg overflow-hidden card-hover border border-border',
      isCompact ? 'flex gap-4' : ''
    )}>
      {/* Image */}
      <Link 
        to={`/courses/${course.id}`}
        className={cn(
          'block relative overflow-hidden',
          isCompact ? 'w-24 h-24 flex-shrink-0' : 'aspect-[4/3]'
        )}
      >
        <img
          src={course.image}
          alt={course.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {course.badge && !isCompact && (
          <span
            className={cn(
              'absolute top-3 left-3 px-2 py-1 text-xs font-semibold rounded',
              badgeStyles[course.badge]
            )}
          >
            {badgeLabels[course.badge]}
          </span>
        )}
      </Link>

      {/* Content */}
      <div className={cn('p-4', isCompact && 'flex-1 py-2')}>
        {/* Category tag */}
        {!isCompact && (
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
            {course.category.replace('-', ' & ')}
          </p>
        )}

        {/* Title */}
        <Link to={`/courses/${course.id}`}>
          <h3 className={cn(
            'font-display font-semibold text-foreground group-hover:text-primary transition-colors',
            isCompact ? 'text-sm line-clamp-2' : 'text-lg mb-2'
          )}>
            {course.title}
          </h3>
        </Link>

        {/* Description (only for default variant) */}
        {!isCompact && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
            {course.shortDescription}
          </p>
        )}

        {/* Price */}
        <div className={cn('flex items-center gap-2', isCompact ? 'mt-1' : 'mb-4')}>
          {course.originalPrice && (
            <span className="price-original">
              {formatCurrency(course.originalPrice)}
            </span>
          )}
          <span className={cn(
            'font-semibold',
            course.originalPrice ? 'price-sale' : 'text-foreground'
          )}>
            {formatCurrency(course.price)}
          </span>
        </div>

        {/* Actions (only for default variant) */}
        {!isCompact && (
          <div className="flex items-center gap-2">
            <Link to={`/courses/${course.id}`} className="flex-1">
              <Button variant="outline" className="w-full">
                View Details
              </Button>
            </Link>
            <Button
              size="icon"
              variant="secondary"
              onClick={handleAddToCart}
              className="flex-shrink-0"
            >
              <ShoppingCart className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
