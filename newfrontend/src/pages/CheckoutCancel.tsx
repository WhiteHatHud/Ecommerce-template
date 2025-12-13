import { Link } from 'react-router-dom';
import { XCircle, ArrowLeft, ShoppingCart } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';

export default function CheckoutCancel() {
  return (
    <Layout>
      <div className="bg-background min-h-screen">
        <div className="container-wide section-spacing">
          <div className="max-w-md mx-auto text-center">
            <div className="mb-6 flex justify-center">
              <div className="h-20 w-20 rounded-full bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center">
                <XCircle className="h-12 w-12 text-orange-600 dark:text-orange-400" />
              </div>
            </div>

            <h1 className="font-display text-3xl md:text-4xl text-foreground mb-4">
              Checkout Cancelled
            </h1>

            <p className="text-muted-foreground mb-8">
              Your payment was not processed. Your cart items have been saved and you can complete your
              purchase at any time.
            </p>

            <div className="space-y-4">
              <Link to="/cart" className="block">
                <Button className="w-full" size="lg">
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Return to Cart
                </Button>
              </Link>

              <Link to="/courses" className="block">
                <Button variant="outline" className="w-full" size="lg">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Continue Shopping
                </Button>
              </Link>
            </div>

            <div className="mt-8 p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">
                Having trouble with checkout? Contact us at{' '}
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
