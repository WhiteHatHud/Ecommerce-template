import { loadStripe, Stripe } from '@stripe/stripe-js';

let stripePromise: Promise<Stripe | null>;

export const getStripe = (): Promise<Stripe | null> => {
  if (!stripePromise) {
    const key = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
    if (!key) {
      console.warn('Stripe publishable key not found');
      return Promise.resolve(null);
    }
    stripePromise = loadStripe(key);
  }
  return stripePromise;
};

export const redirectToCheckout = async (sessionUrl: string): Promise<void> => {
  // Modern Stripe checkout uses a URL redirect
  window.location.href = sessionUrl;
};

export const redirectToCheckoutSession = async (sessionId: string): Promise<void> => {
  const stripe = await getStripe();
  if (!stripe) {
    throw new Error('Stripe not initialized');
  }
  // Use stripe.checkout.sessions.retrieve in server, client just redirects
  // For client-side, we use the Checkout session URL from backend
  console.log('Stripe session ID:', sessionId);
};
