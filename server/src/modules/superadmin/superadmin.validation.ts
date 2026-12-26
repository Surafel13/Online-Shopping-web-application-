import { z } from "zod";

export const updateUserSchema = z.object({
  username: z.string().trim().min(2, "Username must be at least 2 characters").max(60).optional(),
  email: z.string().trim().email("Invalid email address").optional(),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  isActive: z.boolean().optional(),
  status: z.enum(["active", "inactive", "suspended"]).optional(),
});

export const updateUserStatusSchema = z.object({
  isActive: z.boolean().optional(),
  status: z.enum(["active", "inactive", "suspended"]).optional(),
}).refine((data) => data.isActive !== undefined || data.status !== undefined, {
  message: "Either isActive or status must be provided",
});
