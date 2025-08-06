import { z } from 'zod';

export const loginSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50, 'Name must be less than 50 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits').max(15, 'Phone number must be less than 15 digits'),
  countryCode: z.string().min(1, 'Please select a country code'),
});

export const otpSchema = z.object({
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  countryCode: z.string().min(1, 'Please select a country code'),
  otp: z.string().length(6, 'OTP must be exactly 6 digits').regex(/^\d{6}$/, 'OTP must contain only digits'),
});

export const chatroomSchema = z.object({
  name: z.string().min(1, 'Chatroom name is required').max(50, 'Chatroom name must be less than 50 characters'),
});

export const messageSchema = z.object({
  content: z.string().min(1, 'Message cannot be empty').max(1000, 'Message must be less than 1000 characters'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type OTPFormData = z.infer<typeof otpSchema>;
export type ChatroomFormData = z.infer<typeof chatroomSchema>;
export type MessageFormData = z.infer<typeof messageSchema>; 