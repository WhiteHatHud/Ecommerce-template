import api from './api';
import { Donation, CheckoutSession } from '@/types';

export const donationsService = {
  getMyDonations: async (): Promise<Donation[]> => {
    const response = await api.get('/api/donations/me');
    return response.data;
  },

  createCheckout: async (amount: number, cause?: string): Promise<CheckoutSession> => {
    const response = await api.post('/api/donations/checkout', { amount, cause });
    return response.data;
  },
};

export default donationsService;
