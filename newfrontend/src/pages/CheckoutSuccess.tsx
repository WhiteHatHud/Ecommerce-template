import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, ArrowRight } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/store/cartStore';

export default function CheckoutSuccess() {
  const { clearCartApi } = useCartStore();

  useEffect(() => {
    // Clear cart on success (from backend)
    clearCartApi();
  }, [clearCartApi]);

  return (
    <Layout>
      <div className="bg-background min-h-screen">
        <div className="container-wide section-spacing">
          <div className="max-w-md mx-auto text-center">
            <div className="mb-6 flex justify-center">
              <div className="h-20 w-20 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-400" />
              </div>
            </div>

            <h1 className="font-display text-3xl md:text-4xl text-foreground mb-4">
              Payment Successful!
            </h1>

            <p className="text-muted-foreground mb-8">
              Thank you for your purchase. You'll receive a confirmation email shortly with your
              enrollment details and access instructions.
            </p>

            <div className="space-y-4">
              <Link to="/dashboard" className="block">
                <Button className="w-full" size="lg">
                  Go to Dashboard
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>

              <Link to="/courses" className="block">
                <Button variant="outline" className="w-full" size="lg">
                  Browse More Courses
                </Button>
              </Link>
            </div>

            <div className="mt-8 p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">
                Need help? Contact us at{' '}
                <a href="mailto:support@example.com" className="text-primary hover:underline">
                  support@example.com
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
