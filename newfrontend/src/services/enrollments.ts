import api from './api';
import { Enrollment } from '@/types';

export const enrollmentsService = {
  getMyEnrollments: async (): Promise<Enrollment[]> => {
    const response = await api.get('/api/enrollments/me');
    return response.data;
  },

  getById: async (id: string): Promise<Enrollment> => {
    const response = await api.get(`/api/enrollments/${id}`);
    return response.data;
  },

  enroll: async (courseId: string, sessionId?: string): Promise<Enrollment> => {
    const response = await api.post('/api/enrollments', { course_id: courseId, session_id: sessionId });
    return response.data;
  },

  downloadCalendar: async (enrollmentId: string): Promise<Blob> => {
    const response = await api.post(`/api/enrollments/${enrollmentId}/calendar`, {}, {
      responseType: 'blob',
    });
    return response.data;
  },

  cancel: async (enrollmentId: string): Promise<void> => {
    await api.delete(`/api/enrollments/${enrollmentId}`);
  },
};

export default enrollmentsService;
