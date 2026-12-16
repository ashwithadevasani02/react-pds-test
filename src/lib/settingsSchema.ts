import { z } from 'zod';

export const settingsSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(50, 'Name must be 50 characters or fewer.'),
  email: z.string().trim().min(1, 'Email is required.').email('Enter a valid email address.'),
  storeName: z
    .string()
    .trim()
    .min(2, 'Store name must be at least 2 characters.')
    .max(60, 'Store name must be 60 characters or fewer.'),
  website: z
    .string()
    .trim()
    .refine((value) => value === '' || /^https?:\/\/\S+\.\S+/.test(value), {
      message: 'Enter a full URL starting with http:// or https://',
    }),
  bio: z.string().max(160, 'Bio must be 160 characters or fewer.'),
  orderEmails: z.boolean(),
  weeklyReport: z.boolean(),
  simulateErrors: z.boolean(),
});

export type SettingsFormValues = z.infer<typeof settingsSchema>;
