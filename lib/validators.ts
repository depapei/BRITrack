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
  start_date: z.string(),
  end_date: z.string(),
  owner_id: z.number().int(),
  member_ids: z.array(z.number().int()).optional(),
});

export const taskSchema = z.object({
  project_id: z.number().int(),
  title: z.string().min(2),
  description: z.string().optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).default("TODO"),
  start_date: z.string(),
  due_date: z.string(),
  assignee_id: z.number().int().optional(),
});
