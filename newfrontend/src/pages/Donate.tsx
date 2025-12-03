import { Layout } from '@/components/layout/Layout';
import { CourseGrid } from '@/components/course/CourseGrid';
import { mockCourses } from '@/data/mockCourses';
import { Heart, Droplets, BookOpen, Home } from 'lucide-react';

const causes = [
  {
    icon: Droplets,
    title: 'Water Wells',
    description: 'Provide clean water to communities in need.',
  },
  {
    icon: BookOpen,
    title: 'Islamic Education',
    description: 'Support madrasahs and Islamic learning centers.',
  },
  {
    icon: Home,
    title: 'Mosque Building',
    description: 'Help establish houses of worship.',
  },
  {
    icon: Heart,
    title: 'Orphan Support',
    description: 'Care for orphans and vulnerable children.',
  },
];

export default function Donate() {
  const infaqCourses = mockCourses.filter((c) => c.category === 'infaq-waqaf');

  return (
    <Layout>
      {/* Hero */}
      <section className="bg-primary py-16 md:py-24">
        <div className="container-wide">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-display text-4xl md:text-5xl text-primary-foreground mb-6">
              Infaq & Waqaf
            </h1>
            <p className="text-lg text-primary-foreground/80">
              Contribute to ongoing charitable projects and earn continuous rewards.
              Your generosity creates lasting impact.
            </p>
          </div>
        </div>
      </section>

      {/* Causes */}
      <section className="section-spacing bg-background">
        <div className="container-wide">
          <h2 className="font-display text-3xl text-foreground mb-8 text-center">
            Where Your Donations Go
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {causes.map((cause) => (
              <div
                key={cause.title}
                className="bg-card border border-border rounded-lg p-6 text-center card-hover"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 text-primary rounded-full mb-4">
                  <cause.icon className="h-6 w-6" />
                </div>
                <h3 className="font-display text-lg text-foreground mb-2">
                  {cause.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {cause.description}
                </p>
              </div>
            ))}
          </div>

          {/* Available programs */}
          <h2 className="font-display text-3xl text-foreground mb-8 text-center">
            Donation Programs
          </h2>
          <CourseGrid courses={infaqCourses} columns={3} />
        </div>
      </section>

      {/* Hadith */}
      <section className="bg-secondary py-12">
        <div className="container-narrow text-center">
          <blockquote className="text-lg text-foreground italic mb-4">
            "When a person dies, their deeds come to an end except for three: 
            ongoing charity (sadaqah jariyah), knowledge that benefits others, 
            and a righteous child who prays for them."
          </blockquote>
          <cite className="text-muted-foreground">— Prophet Muhammad ﷺ (Sahih Muslim)</cite>
        </div>
      </section>
    </Layout>
  );
}
