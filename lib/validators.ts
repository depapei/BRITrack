import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["ADMIN", "LEADER", "MEMBER"]).optional(),
});

export const projectSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  startDate: z.string(), // Updated from start_date
  endDate: z.string(), // Updated from end_date
  ownerId: z.number().int(), // Updated from owner_id
  member_ids: z.array(z.number().int()).optional(), // Keeping member_ids as is for now (see note below)
});

export const taskSchema = z.object({
  projectId: z.number().int(), // Updated from project_id
  title: z.string().min(2),
  description: z.string().optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).default("TODO"),
  startDate: z.string(), // Updated from start_date
  dueDate: z.string(), // Updated from due_date
  estDuration: z.number().nullable().optional(), // ⬅️ tambahin ini
  assigneeId: z.number().int().optional(), // Updated from assignee_id
  
});
