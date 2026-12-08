import { z } from "zod";

export const shopDetailsSchema = z.object({
  name: z.string().trim().min(2, "Shop name is required").max(120),
  category: z.string().trim().max(60).optional().or(z.literal("")),
  address: z.string().trim().max(300).optional().or(z.literal("")),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  phone: z.string().trim().regex(/^\+?[0-9]{10,15}$/, "Enter a valid phone number").optional().or(z.literal("")),
  logoUrl: z.string().url().optional().or(z.literal("")),
});

export type ShopDetailsInput = z.infer<typeof shopDetailsSchema>;
