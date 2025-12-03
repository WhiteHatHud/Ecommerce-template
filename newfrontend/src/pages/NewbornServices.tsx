import { Layout } from '@/components/layout/Layout';
import { CourseGrid } from '@/components/course/CourseGrid';
import { mockCourses } from '@/data/mockCourses';
import { Baby, Heart, Star, BookOpen } from 'lucide-react';

const services = [
  {
    icon: Baby,
    title: 'Aqiqah',
    description: 'Traditional sacrifice on the 7th day, distributed to family and the needy.',
  },
  {
    icon: Heart,
    title: 'Tahnik',
    description: 'Blessed ceremony with softened dates, following the Sunnah.',
  },
  {
    icon: Star,
    title: 'Naming Ceremony',
    description: 'Beautiful naming ceremony with dua and celebration.',
  },
  {
    icon: BookOpen,
    title: 'Certificate',
    description: 'Official certificate documenting the ceremonies performed.',
  },
];

export default function NewbornServices() {
  const newbornCourses = mockCourses.filter((c) => c.category === 'newborn');

  return (
    <Layout>
      {/* Hero */}
      <section className="bg-secondary py-16 md:py-24">
        <div className="container-wide">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-display text-4xl md:text-5xl text-foreground mb-6">
              Newborn Services
            </h1>
            <p className="text-lg text-muted-foreground">
              Welcome your little one into the world with blessed Islamic traditions.
              We handle everything so you can focus on your growing family.
            </p>
          </div>
        </div>
      </section>

      {/* Services overview */}
      <section className="section-spacing bg-background">
        <div className="container-wide">
          <h2 className="font-display text-3xl text-foreground mb-8 text-center">
            Our Services Include
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {services.map((service) => (
              <div
                key={service.title}
                className="bg-card border border-border rounded-lg p-6 text-center card-hover"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 text-primary rounded-full mb-4">
                  <service.icon className="h-6 w-6" />
                </div>
                <h3 className="font-display text-lg text-foreground mb-2">
                  {service.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {service.description}
                </p>
              </div>
            ))}
          </div>

          {/* Packages */}
          <h2 className="font-display text-3xl text-foreground mb-8 text-center">
            Available Packages
          </h2>
          <CourseGrid courses={newbornCourses} columns={3} />
        </div>
      </section>

      {/* Process */}
      <section className="section-spacing bg-secondary">
        <div className="container-narrow">
          <h2 className="font-display text-3xl text-foreground mb-8 text-center">
            How It Works
          </h2>
          <div className="space-y-8">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
                1
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">Book Your Package</h3>
                <p className="text-muted-foreground">
                  Choose from our range of packages and book online. We'll confirm your booking within 24 hours.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
                2
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">Consultation</h3>
                <p className="text-muted-foreground">
                  Our team will contact you to discuss details, timing, and any special requirements.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
                3
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">Ceremony Day</h3>
                <p className="text-muted-foreground">
                  We perform the ceremonies with care and provide you with documentation and certificates.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
