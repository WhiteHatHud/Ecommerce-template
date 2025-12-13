import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, Edit } from 'lucide-react';
import { useAuth } from '@clerk/clerk-react';
import { Button } from '@/components/ui/button';
import { Course } from '@/types';
import { formatCurrency } from '@/utils/formatters';
import { useCartStore } from '@/store/cartStore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface CourseCardProps {
  course: Course;
  variant?: 'default' | 'compact';
  isAdmin?: boolean;
  onDelete?: (courseId: string) => void;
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

export function CourseCard({ course, variant = 'default', isAdmin = false, onDelete }: CourseCardProps) {
  const navigate = useNavigate();
  const { isSignedIn } = useAuth();
  const { toast } = useToast();
  const addItemApi = useCartStore((state) => state.addItemApi);
  const isCompact = variant === 'compact';

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Check if user is signed in
    if (!isSignedIn) {
      toast({
        title: 'Sign In Required',
        description: 'Please sign in to add items to your cart.',
        variant: 'destructive',
      });
      navigate('/sign-in');
      return;
    }

    // Add to cart via API (synced with backend)
    try {
      await addItemApi(course.id, 1);
      toast({
        title: 'Added to Cart',
        description: `${course.title} has been added to your cart.`,
      });
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast({
        title: 'Error',
        description: 'Failed to add item to cart. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onDelete) {
      onDelete(course.id);
    }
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

        {/* Admin Actions - Top Right */}
        {isAdmin && !isCompact && (
          <div className="absolute top-3 right-3 flex gap-2">
            <Link to={`/admin/edit/${course.id}`} onClick={(e) => e.stopPropagation()}>
              <Button
                size="icon"
                variant="secondary"
                className="h-8 w-8 bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Edit className="h-4 w-4" />
              </Button>
            </Link>
            <Button
              size="icon"
              variant="destructive"
              className="h-8 w-8"
              onClick={handleDelete}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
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
