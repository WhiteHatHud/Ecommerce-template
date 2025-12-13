import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, Loader2 } from 'lucide-react';
import { useAuth } from '@clerk/clerk-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/store/cartStore';
import { formatCurrency } from '@/utils/formatters';

export default function Cart() {
  const navigate = useNavigate();
  const { isSignedIn } = useAuth();
  const {
    items,
    removeItemApi,
    updateQuantityApi,
    getTotal,
    clearCartApi,
    fetchCart,
    loading
  } = useCartStore();
  const total = getTotal();

  // Fetch cart from backend when signed in
  useEffect(() => {
    if (isSignedIn) {
      fetchCart();
    }
  }, [isSignedIn, fetchCart]);

  const handleCheckout = () => {
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <Layout>
        <div className="container-wide section-spacing">
          <div className="max-w-md mx-auto text-center">
            <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
            <h1 className="font-display text-3xl text-foreground mb-4">
              Your Cart is Empty
            </h1>
            <p className="text-muted-foreground mb-8">
              Looks like you haven't added any courses yet.
            </p>
            <Link to="/courses">
              <Button size="lg">Browse Courses</Button>
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="bg-background min-h-screen">
        <div className="container-wide section-spacing">
          <h1 className="font-display text-3xl md:text-4xl text-foreground mb-8">
            Shopping Cart
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map(({ course, quantity, id }) => (
                <div
                  key={id || course.id}
                  className="bg-card border border-border rounded-lg p-4 flex gap-4"
                >
                  {/* Image */}
                  <Link
                    to={`/courses/${course.id}`}
                    className="flex-shrink-0 w-24 h-24 rounded-md overflow-hidden"
                  >
                    <img
                      src={course.image}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <Link to={`/courses/${course.id}`}>
                      <h3 className="font-display font-semibold text-foreground hover:text-primary transition-colors truncate">
                        {course.title}
                      </h3>
                    </Link>
                    <p className="text-sm text-muted-foreground mt-1">
                      {formatCurrency(course.price)} each
                    </p>

                    {/* Quantity controls */}
                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex items-center border border-border rounded-md">
                        <button
                          type="button"
                          className="p-1.5 hover:bg-secondary transition-colors"
                          onClick={() => id && updateQuantityApi(id, quantity - 1)}
                          disabled={loading || !id}
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="px-3 py-1 min-w-[40px] text-center text-sm font-medium">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          className="p-1.5 hover:bg-secondary transition-colors"
                          onClick={() => id && updateQuantityApi(id, quantity + 1)}
                          disabled={loading || !id}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <button
                        type="button"
                        className="p-1.5 text-muted-foreground hover:text-destructive transition-colors"
                        onClick={() => id && removeItemApi(id)}
                        disabled={loading || !id}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Subtotal */}
                  <div className="text-right">
                    <p className="font-semibold text-foreground">
                      {formatCurrency(course.price * quantity)}
                    </p>
                  </div>
                </div>
              ))}

              {/* Clear cart */}
              <div className="pt-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearCartApi}
                  className="text-muted-foreground hover:text-destructive"
                  disabled={loading}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Clear Cart
                </Button>
              </div>
            </div>

            {/* Order summary */}
            <div className="lg:col-span-1">
              <div className="bg-card border border-border rounded-lg p-6 sticky top-24">
                <h2 className="font-display text-xl text-foreground mb-6">
                  Order Summary
                </h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="text-foreground">{formatCurrency(total)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax</span>
                    <span className="text-foreground">Calculated at checkout</span>
                  </div>
                </div>

                <div className="border-t border-border pt-4 mb-6">
                  <div className="flex justify-between">
                    <span className="font-semibold text-foreground">Total</span>
                    <span className="font-bold text-lg text-foreground">
                      {formatCurrency(total)}
                    </span>
                  </div>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleCheckout}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    'Proceed to Checkout'
                  )}
                </Button>

                <p className="text-xs text-muted-foreground text-center mt-4">
                  Secure checkout powered by Stripe
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
