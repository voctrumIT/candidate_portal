import { fetchApi } from '../lib/api';

export interface CandidateRegisterPayload {
  firstName: string;
  lastName: string;
  name?: string;
  email: string;
  password: string;
  otp: string;
  contactNumber?: string;
}

export const authService = {
  login: async (data: any) => {
    return fetchApi('/api/Candidate/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  
  register: async (data: CandidateRegisterPayload | Record<string, any>) => {
    return fetchApi('/api/Candidate/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  sendOtp: async (data: { email: string }) => {
    return fetchApi('/api/Candidate/send-otp', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  verifyOtp: async (data: { email: string; otp: string }) => {
    return fetchApi('/api/Candidate/verify-otp', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  forgotPassword: async (data: any) => {
    return fetchApi('/api/Candidate/forgot-password', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  changePassword: async (data: { email: string; oldPassword: string; newPassword: string }) => {
    return fetchApi('/api/Candidate/change-password', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

