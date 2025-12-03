import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Course, CartItem } from '@/types';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  
  // Actions
  addItem: (course: Course, quantity?: number) => void;
  removeItem: (courseId: string) => void;
  updateQuantity: (courseId: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  setCartOpen: (open: boolean) => void;
  
  // Computed
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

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
    }),
    {
      name: 'mana-cart',
    }
  )
);
