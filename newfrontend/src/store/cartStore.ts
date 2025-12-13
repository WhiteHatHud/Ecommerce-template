import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Course, CartItem } from '@/types';
import { cartService } from '@/services/cart';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  loading: boolean;
  error: string | null;

  // Actions
  addItem: (course: Course, quantity?: number) => void;
  removeItem: (courseId: string) => void;
  updateQuantity: (courseId: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  setCartOpen: (open: boolean) => void;

  // API actions (for authenticated users)
  fetchCart: () => Promise<void>;
  addItemApi: (courseId: string, quantity: number, sessionId?: string) => Promise<void>;
  removeItemApi: (itemId: string) => Promise<void>;
  updateQuantityApi: (itemId: string, quantity: number) => Promise<void>;
  clearCartApi: () => Promise<void>;

  // Computed
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      loading: false,
      error: null,

      // Local cart actions (for guest users or fallback)
      addItem: (course, quantity = 1) => {
        const { items } = get();
        const existingItem = items.find((item) => item.course.id === course.id);

        if (existingItem) {
          set({
            items: items.map((item) =>
              item.course.id === course.id
                ? { ...item, quantity: item.quantity + quantity }
                : item
            ),
          });
        } else {
          set({ items: [...items, { course, quantity }] });
        }
      },

      removeItem: (courseId) => {
        set({ items: get().items.filter((item) => item.course.id !== courseId) });
      },

      updateQuantity: (courseId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(courseId);
          return;
        }
        set({
          items: get().items.map((item) =>
            item.course.id === courseId ? { ...item, quantity } : item
          ),
        });
      },

      clearCart: () => {
        set({ items: [] });
      },

      toggleCart: () => {
        set({ isOpen: !get().isOpen });
      },

      setCartOpen: (open) => {
        set({ isOpen: open });
      },

      getTotal: () => {
        return get().items.reduce(
          (total, item) => total + item.course.price * item.quantity,
          0
        );
      },

      getItemCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0);
      },

      // API cart actions (for authenticated users)
      fetchCart: async () => {
        set({ loading: true, error: null });
        try {
          const items = await cartService.getItems();
          set({ items, loading: false });
        } catch (error) {
          set({ error: 'Failed to fetch cart', loading: false });
          console.error('Failed to fetch cart:', error);
        }
      },

      addItemApi: async (courseId, quantity, sessionId) => {
        set({ loading: true, error: null });
        try {
          const newItem = await cartService.addItem(courseId, quantity, sessionId);
          set((state) => ({
            items: [...state.items, newItem],
            loading: false,
          }));
        } catch (error) {
          set({ error: 'Failed to add item', loading: false });
          console.error('Failed to add item:', error);
        }
      },

      removeItemApi: async (itemId) => {
        set({ loading: true, error: null });
        try {
          await cartService.removeItem(itemId);
          set((state) => ({
            items: state.items.filter((item) => item.id !== itemId),
            loading: false,
          }));
        } catch (error) {
          set({ error: 'Failed to remove item', loading: false });
          console.error('Failed to remove item:', error);
        }
      },

      updateQuantityApi: async (itemId, quantity) => {
        if (quantity <= 0) {
          await get().removeItemApi(itemId);
          return;
        }
        set({ loading: true, error: null });
        try {
          const updated = await cartService.updateItem(itemId, quantity);
          set((state) => ({
            items: state.items.map((item) =>
              item.id === itemId ? updated : item
            ),
            loading: false,
          }));
        } catch (error) {
          set({ error: 'Failed to update quantity', loading: false });
          console.error('Failed to update quantity:', error);
        }
      },

      clearCartApi: async () => {
        set({ loading: true, error: null });
        try {
          await cartService.clear();
          set({ items: [], loading: false });
        } catch (error) {
          set({ error: 'Failed to clear cart', loading: false });
          console.error('Failed to clear cart:', error);
        }
      },
    }),
    {
      name: 'mana-cart',
    }
  )
);
