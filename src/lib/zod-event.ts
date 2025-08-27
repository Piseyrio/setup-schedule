// lib/zod-event.ts
import { z } from "zod";

export const eventSchema = z.object({
  id: z.number().optional(),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().nullable(),
  start: z.coerce.date(),
  end: z.coerce.date(),
  allDay: z.boolean().optional().default(false),
  color: z.string().optional().nullable(),
  status: z.enum(["TENTATIVE", "CONFIRMED", "CANCELLED"]).default("CONFIRMED"),
  teacherId: z.number().optional().nullable(),
  classId: z.number().optional().nullable(),
  subjectId: z.number().optional().nullable(),
});
export type EventSchema = z.infer<typeof eventSchema>;
