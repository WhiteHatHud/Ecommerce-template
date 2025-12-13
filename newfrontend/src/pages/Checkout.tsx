import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '@clerk/clerk-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCartStore } from '@/store/cartStore';
import { cartService } from '@/services/cart';
import { redirectToCheckout } from '@/lib/stripe';
import { formatCurrency } from '@/utils/formatters';
import { useToast } from '@/hooks/use-toast';

export default function Checkout() {
  const navigate = useNavigate();
  const { isSignedIn, isLoaded, user } = useAuth();
  const { items, getTotal, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
  });

  const total = getTotal();

  // Redirect to sign-in if not authenticated
  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      toast({
        title: 'Authentication Required',
        description: 'Please sign in to proceed with checkout.',
        variant: 'destructive',
      });
      navigate('/sign-in');
    }
  }, [isLoaded, isSignedIn, navigate, toast]);

  // Pre-fill form with user data if available
  useEffect(() => {
    if (user) {
      setFormData({
        name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || '',
        email: user.primaryEmailAddress?.emailAddress || '',
      });
    }
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      // Call backend to create checkout session
      const checkoutSession = await cartService.checkout();

      if (checkoutSession.url) {
        // Redirect to Stripe Checkout
        redirectToCheckout(checkoutSession.url);
      } else {
        toast({
          title: 'Error',
          description: 'Failed to create checkout session',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      console.error('Checkout error:', error);

      let errorMessage = 'Failed to proceed to checkout. Please try again.';
      if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail;
      }

      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Show loading while checking authentication
  if (!isLoaded) {
    return (
      <Layout>
        <div className="bg-background min-h-screen">
          <div className="container-wide section-spacing">
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
                <p className="text-muted-foreground">Loading...</p>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <Layout>
      <div className="bg-background min-h-screen">
        <div className="container-wide section-spacing">
          <div className="max-w-2xl mx-auto">
            <h1 className="font-display text-3xl md:text-4xl text-foreground mb-8">
              Checkout
            </h1>

            <div className="grid grid-cols-1 gap-8">
              {/* Order Summary */}
              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="font-display text-xl text-foreground mb-4">
                  Order Summary
                </h2>

                <div className="space-y-3 mb-4">
                  {items.map(({ course, quantity, id }) => (
                    <div key={id || course.id} className="flex justify-between text-sm">
                      <span className="text-foreground">
                        {course.title} <span className="text-muted-foreground">× {quantity}</span>
                      </span>
                      <span className="text-foreground font-medium">
                        {formatCurrency(course.price * quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border pt-4">
                  <div className="flex justify-between">
                    <span className="font-semibold text-foreground">Total</span>
                    <span className="font-bold text-lg text-foreground">
                      {formatCurrency(total)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="font-display text-xl text-foreground mb-4">
                  Contact Information
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="John Doe"
                      required
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="john@example.com"
                      required
                      disabled={loading}
                    />
                  </div>

                  {/* Security badges */}
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mt-6">
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4" />
                      <span>Secure Checkout</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4" />
                      <span>256-bit SSL</span>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-4 w-4 mr-2" />
                        Continue to Payment
                      </>
                    )}
                  </Button>

                  <p className="text-xs text-muted-foreground text-center">
                    You'll be redirected to Stripe to complete your payment securely
                  </p>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
