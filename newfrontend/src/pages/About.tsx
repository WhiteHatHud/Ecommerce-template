import { Layout } from '@/components/layout/Layout';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { BookOpen, Heart, Users, Award } from 'lucide-react';

const values = [
  {
    icon: BookOpen,
    title: 'Authentic Knowledge',
    description: 'Our curriculum is developed by qualified scholars, ensuring accuracy and authenticity in every lesson.',
  },
  {
    icon: Heart,
    title: 'Compassionate Teaching',
    description: 'We believe in nurturing understanding through patience, empathy, and care for each student\'s journey.',
  },
  {
    icon: Users,
    title: 'Community Focus',
    description: 'Building strong bonds within the Muslim community through shared learning experiences.',
  },
  {
    icon: Award,
    title: 'Excellence in Service',
    description: 'We strive for the highest standards in everything we do, from course content to customer support.',
  },
];

export default function About() {
  return (
    <Layout>
      {/* Hero */}
      <section className="bg-secondary py-16 md:py-24">
        <div className="container-wide">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-display text-4xl md:text-5xl text-foreground mb-6">
              About Ma'na Initiative
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Ma'na (مَعْنَى), meaning "meaning" in Arabic, represents our commitment to helping 
              Muslims discover profound understanding in their faith through accessible, 
              high-quality Islamic education.
            </p>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="section-spacing bg-background">
        <div className="container-narrow">
          <h2 className="font-display text-3xl text-foreground mb-6 text-center">
            Our Story
          </h2>
          <div className="prose prose-lg text-muted-foreground mx-auto">
            <p>
              Founded in Singapore, Ma'na Initiative was born from a simple observation: 
              many Muslims seek to deepen their understanding of Islam but struggle to find 
              accessible, reliable resources that fit their busy lives.
            </p>
            <p>
              We set out to bridge this gap by creating a platform that brings together 
              qualified scholars, modern teaching methods, and flexible learning formats. 
              Our courses cover everything from foundational knowledge to specialized topics, 
              all designed with the contemporary Muslim in mind.
            </p>
            <p>
              Beyond education, we offer essential services for life's important moments – 
              from newborn ceremonies to charitable giving – helping families mark their 
              milestones in accordance with Islamic traditions.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-spacing bg-secondary">
        <div className="container-wide">
          <h2 className="font-display text-3xl text-foreground mb-12 text-center">
            Our Values
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value) => (
              <div
                key={value.title}
                className="bg-card rounded-lg p-6 text-center card-hover"
              >
                <div className="inline-flex items-center justify-center w-14 h-14 bg-primary/10 text-primary rounded-full mb-4">
                  <value.icon className="h-7 w-7" />
                </div>
                <h3 className="font-display text-lg text-foreground mb-2">
                  {value.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-spacing bg-primary">
        <div className="container-wide text-center">
          <h2 className="font-display text-3xl text-primary-foreground mb-4">
            Ready to Begin Your Journey?
          </h2>
          <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">
            Explore our courses and discover the meaning in your faith today.
          </p>
          <Link to="/courses">
            <Button variant="hero-outline" size="xl">
              Browse Courses
            </Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
}
