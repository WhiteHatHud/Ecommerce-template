import { create } from 'zustand';
import { User, Enrollment } from '@/types';

interface UserState {
  user: User | null;
  enrollments: Enrollment[];
  isLoading: boolean;
  
  // Actions
  setUser: (user: User | null) => void;
  setEnrollments: (enrollments: Enrollment[]) => void;
  setLoading: (loading: boolean) => void;
  clearUser: () => void;
  
  // Computed
  isEnrolled: (courseId: string) => boolean;
}

export const useUserStore = create<UserState>()((set, get) => ({
  user: null,
  enrollments: [],
  isLoading: false,

  setUser: (user) => {
    set({ user });
  },

  setEnrollments: (enrollments) => {
    set({ enrollments });
  },

  setLoading: (isLoading) => {
    set({ isLoading });
  },

  clearUser: () => {
    set({ user: null, enrollments: [] });
  },

  isEnrolled: (courseId) => {
    return get().enrollments.some(
      (e) => e.courseId === courseId && e.status === 'active'
    );
  },
}));
