import api from './api';
import { CartItem, CheckoutSession } from '@/types';

export const cartService = {
  getItems: async (): Promise<CartItem[]> => {
    const response = await api.get('/api/cart/items');
    return response.data.items; // Extract items array from CartResponse
  },

  addItem: async (courseId: string, quantity: number, sessionId?: string): Promise<CartItem> => {
    const response = await api.post('/api/cart/items', { course_id: courseId, quantity, session_id: sessionId });
    return response.data;
  },

  updateItem: async (itemId: string, quantity: number): Promise<CartItem> => {
    const response = await api.patch(`/api/cart/items/${itemId}`, { quantity });
    return response.data;
  },

  removeItem: async (itemId: string): Promise<void> => {
    await api.delete(`/api/cart/items/${itemId}`);
  },

  clear: async (): Promise<void> => {
    await api.delete('/api/cart');
  },

  checkout: async (): Promise<CheckoutSession> => {
    const response = await api.post('/api/cart/checkout');
    return response.data;
  },
};

export default cartService;
