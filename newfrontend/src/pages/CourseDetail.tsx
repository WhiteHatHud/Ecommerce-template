import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Minus, Plus, ShoppingCart, CreditCard, CheckCircle } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { CourseCard } from '@/components/course/CourseCard';
import { coursesApi } from '@/services/api';
import { mapBackendCourse } from '@/utils/courseMapper';
import { formatCurrency } from '@/utils/formatters';
import { useCartStore } from '@/store/cartStore';
import { cn } from '@/lib/utils';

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

export default function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((state) => state.addItem);

  // Fetch course by ID
  const { data: courseData, isLoading, error } = useQuery({
    queryKey: ['course', id],
    queryFn: async () => {
      if (!id) throw new Error('Course ID is required');
      const response = await coursesApi.getById(id);
      return response.data;
    },
    enabled: !!id,
  });

  // Fetch all courses for related courses
  const { data: allCoursesData } = useQuery({
    queryKey: ['courses'],
    queryFn: async () => {
      const response = await coursesApi.getAll();
      return response.data;
    },
  });

  // Map backend data to frontend format
  const course = courseData ? mapBackendCourse(courseData) : null;
  const allCourses = allCoursesData?.map(mapBackendCourse) || [];

  // Get related courses (same category, excluding current course)
  const relatedCourses = course
    ? allCourses
        .filter(c => c.id !== course.id && c.category === course.category)
        .slice(0, 3)
    : [];

  // Loading state
  if (isLoading) {
    return (
      <Layout>
        <div className="container-wide section-spacing">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading course...</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // Error or not found state
  if (error || !course) {
    return (
      <Layout>
        <div className="container-wide section-spacing text-center">
          <h1 className="font-display text-3xl text-foreground mb-4">Course Not Found</h1>
          <p className="text-muted-foreground mb-8">
            {error ? (error as Error).message : "The course you're looking for doesn't exist."}
          </p>
          <Link to="/courses">
            <Button>Browse All Courses</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const handleAddToCart = () => {
    addItem(course, quantity);
    console.log('Added to cart:', course.title, 'Quantity:', quantity);
  };

  const handlePayWithCard = () => {
    console.log('Pay with card clicked - will be wired to Stripe');
  };

  return (
    <Layout>
      <div className="bg-background">
        <div className="container-wide section-spacing">
          {/* Breadcrumb */}
          <nav className="mb-8 text-sm">
            <ol className="flex items-center gap-2 text-muted-foreground">
              <li>
                <Link to="/" className="hover:text-foreground transition-colors">
                  Home
                </Link>
              </li>
              <li>/</li>
              <li>
                <Link to="/courses" className="hover:text-foreground transition-colors">
                  Courses
                </Link>
              </li>
              <li>/</li>
              <li className="text-foreground">{course.title}</li>
            </ol>
          </nav>

          {/* Main content - Two columns */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
            {/* Left column - Image */}
            <div className="relative aspect-square lg:aspect-[4/3] rounded-lg overflow-hidden">
              <img
                src={course.image}
                alt={course.title}
                className="w-full h-full object-cover"
              />
              {course.badge && (
                <span
                  className={cn(
                    'absolute top-4 left-4 px-3 py-1.5 text-sm font-semibold rounded',
                    badgeStyles[course.badge]
                  )}
                >
                  {badgeLabels[course.badge]}
                </span>
              )}
            </div>

            {/* Right column - Details */}
            <div className="flex flex-col">
              {/* Title */}
              <h1 className="font-display text-3xl md:text-4xl text-foreground mb-4">
                {course.title}
              </h1>

              {/* Price */}
              <div className="flex items-center gap-3 mb-4">
                {course.originalPrice && (
                  <span className="price-original text-lg">
                    {formatCurrency(course.originalPrice)}
                  </span>
                )}
                <span className={cn(
                  'text-2xl font-bold',
                  course.originalPrice ? 'price-sale' : 'text-foreground'
                )}>
                  {formatCurrency(course.price)}
                </span>
              </div>

              {/* Tag line */}
              {course.badge === 'free' && (
                <p className="text-sm text-muted-foreground mb-6">
                  FREE SHIPPING on this item
                </p>
              )}

              {/* Description */}
              <p className="text-muted-foreground mb-6 leading-relaxed">
                {course.shortDescription}
              </p>

              {/* Course info */}
              {(course.instructor || course.duration || course.sessions) && (
                <div className="bg-secondary rounded-lg p-4 mb-6">
                  <h3 className="font-semibold text-foreground mb-3">Course Details</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {course.instructor && (
                      <li>
                        <span className="text-foreground">Instructor:</span> {course.instructor}
                      </li>
                    )}
                    {course.duration && (
                      <li>
                        <span className="text-foreground">Duration:</span> {course.duration}
                      </li>
                    )}
                    {course.sessions && (
                      <li>
                        <span className="text-foreground">Sessions:</span> {course.sessions}
                      </li>
                    )}
                  </ul>
                </div>
              )}

              {/* Quantity */}
              <div className="flex items-center gap-4 mb-6">
                <label className="text-sm font-medium text-foreground">Quantity</label>
                <div className="flex items-center border border-border rounded-md">
                  <button
                    type="button"
                    className="p-2 hover:bg-secondary transition-colors"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 py-2 min-w-[50px] text-center font-medium">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    className="p-2 hover:bg-secondary transition-colors"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  size="lg"
                  className="flex-1"
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  Add to Cart
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  className="flex-1"
                  onClick={handlePayWithCard}
                >
                  <CreditCard className="h-5 w-5 mr-2" />
                  Pay with Card
                </Button>
              </div>
            </div>
          </div>

          {/* Description section */}
          <div className="max-w-3xl mb-16">
            <div className="prose prose-lg text-muted-foreground">
              <h2 className="font-display text-2xl text-foreground mb-4">
                Book a Private Session for '{course.title}'
              </h2>
              <p className="mb-6">
                {course.description}
              </p>
              <p className="mb-6">
                Our courses are designed to provide comprehensive knowledge while respecting your schedule 
                and learning preferences. Whether you're looking for group sessions or private instruction, 
                we tailor the experience to your needs.
              </p>

              {/* Private Session steps */}
              <h3 className="font-display text-xl text-foreground mt-8 mb-4">
                Private Session
              </h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>Step 1:</strong> Select your preferred date and time through our booking system.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>Step 2:</strong> Complete your payment securely online.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>Step 3:</strong> Receive confirmation and materials via email within 24 hours.
                  </span>
                </li>
              </ul>

              {/* Terms */}
              <h3 className="font-display text-xl text-foreground mt-8 mb-4">
                Terms and Conditions
              </h3>
              <ul className="space-y-2 list-disc list-inside text-sm">
                <li>All bookings are non-refundable but may be rescheduled with 48 hours notice.</li>
                <li>Course materials are for personal use only and may not be distributed.</li>
                <li>Participants must be 18 years or older, or accompanied by a guardian.</li>
                <li>We reserve the right to cancel sessions with full refund in case of unforeseen circumstances.</li>
              </ul>
            </div>
          </div>

          {/* Related courses */}
          {relatedCourses.length > 0 && (
            <div>
              <h2 className="font-display text-2xl text-foreground mb-8">
                You May Also Like
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedCourses.map((relatedCourse) => (
                  <CourseCard key={relatedCourse.id} course={relatedCourse} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
