// lib/event-actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { eventSchema, EventSchema } from "@/lib/zod-event";
import { prisma } from "./prisma";


export async function createEvent(data: EventSchema) {
  const parsed = eventSchema.safeParse(data);
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid event");
  await prisma.event.create({ data: parsed.data });
  revalidatePath("/dashboard/schedule");
}

export async function updateEvent(id: number, data: Partial<EventSchema>) {
  const parsed = eventSchema.partial().safeParse(data);
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid event");
  await prisma.event.update({ where: { id }, data: parsed.data });
  revalidatePath("/dashboard/schedule");
}

export async function deleteEvent(id: number) {
  await prisma.event.delete({ where: { id } });
  revalidatePath("/dashboard/schedule");
}
