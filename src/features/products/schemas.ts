import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(140),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  price: z.coerce.number().positive("Price must be greater than 0"),
  category: z.string().trim().max(60).optional().or(z.literal("")),
  stock: z.coerce.number().int().min(0).default(0),
  active: z.coerce.boolean().default(true),
  images: z.array(z.string().url()).default([]),
});

export type ProductInput = z.infer<typeof productSchema>;
