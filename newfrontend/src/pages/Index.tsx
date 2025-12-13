import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Layout } from '@/components/layout/Layout';
import { CourseGrid } from '@/components/course/CourseGrid';
import { Button } from '@/components/ui/button';
import { coursesApi } from '@/services/api';
import { mapBackendCourse } from '@/utils/courseMapper';
import heroBg from '@/assets/hero-bg.jpg';

export default function Index() {
  // Fetch featured courses from API
  const { data: coursesData } = useQuery({
    queryKey: ['courses', 'featured'],
    queryFn: async () => {
      const response = await coursesApi.getAll();
      return response.data;
    },
  });

  // Map and filter for featured courses
  const allCourses = coursesData?.map(mapBackendCourse) || [];
  const featuredCourses = allCourses.filter(course => course.featured);

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative min-h-[600px] lg:min-h-[700px] flex items-center">
        {/* Background image */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${heroBg})`,
          }}
        >
          <div className="hero-overlay absolute inset-0" />
        </div>

        {/* Content */}
        <div className="relative container-wide">
          <div className="max-w-2xl animate-slide-up">
            {/* Arabic title */}
            <h1 className="font-arabic text-7xl md:text-8xl lg:text-9xl text-primary-foreground mb-6">
              صَافِي
            </h1>
            
            {/* Tagline */}
            <p className="text-xl md:text-2xl text-primary-foreground/90 font-display mb-4">
              Begin your journey with clarity and knowledge.
            </p>
            
            {/* Quote */}
            <p className="text-primary-foreground/70 italic mb-8 max-w-md">
              "Seek knowledge from the cradle to the grave."
            </p>

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/courses">
                <Button variant="hero" size="xl">
                  Browse Courses
                </Button>
              </Link>
              <Link to="/about">
                <Button variant="hero-ghost" size="xl">
                  About Us
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pronunciation strip */}
      <section className="bg-secondary py-6">
        <div className="container-wide text-center">
          <p className="text-muted-foreground text-sm md:text-base">
            <span className="font-display font-semibold text-foreground">Ma'na</span> (مَعْنَى) 
            – Arabic for "meaning" – helping you discover profound understanding in every lesson.
          </p>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="section-spacing bg-background">
        <div className="container-wide">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl text-foreground mb-4">
              Featured Courses
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Discover our most popular courses, carefully curated to guide you on your journey of knowledge.
            </p>
          </div>

          <CourseGrid courses={featuredCourses} columns={3} />

          <div className="text-center mt-12">
            <Link to="/courses">
              <Button variant="outline" size="lg">
                View All Courses
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Mission statement */}
      <section className="section-spacing bg-secondary">
        <div className="container-narrow text-center">
          <h2 className="font-display text-3xl md:text-4xl text-foreground mb-6">
            Our Mission
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            At Ma'na Initiative, we are dedicated to making authentic Islamic knowledge accessible 
            to all. Through our carefully designed courses and services, we aim to nurture understanding, 
            build strong foundations, and guide individuals and families on their spiritual journey.
          </p>
        </div>
      </section>
    </Layout>
  );
}
