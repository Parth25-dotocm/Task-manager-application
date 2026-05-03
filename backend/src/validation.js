import { z } from "zod";
import { error } from "./utils.js";

const statuses = ["TODO", "IN_PROGRESS", "DONE"];
const priorities = ["LOW", "MEDIUM", "HIGH"];

export const signupSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8)
});

export const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1)
});

export const projectSchema = z.object({
  name: z.string().trim().min(2),
  description: z.string().trim().min(3)
});

export const memberSchema = z.object({
  userId: z.string().trim().optional(),
  email: z.string().trim().email().toLowerCase().optional()
}).refine((value) => value.userId || value.email, "userId or email is required");

export const taskSchema = z.object({
  title: z.string().trim().min(2),
  description: z.string().trim().min(3),
  priority: z.enum(priorities).default("MEDIUM"),
  status: z.enum(statuses).default("TODO"),
  dueDate: z.coerce.date(),
  projectId: z.string().trim().min(1),
  assignedToId: z.string().trim().min(1).nullable().optional()
});

export const taskUpdateSchema = taskSchema.partial().refine((value) => Object.keys(value).length > 0, "At least one field is required");

export const statusSchema = z.object({
  status: z.enum(statuses)
});

export function validate(schema, data) {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw error(400, "Validation failed", parsed.error.flatten());
  }
  return parsed.data;
}
