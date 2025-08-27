// app/api/events/route.ts
import { NextResponse } from "next/server";
import { eventSchema } from "@/lib/zod-event";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const events = await prisma.event.findMany({ orderBy: { start: "asc" } });
  return NextResponse.json(events);
}

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const e = parsed.data;
  const created = await prisma.event.create({
    data: {
      title: e.title,
      description: e.description ?? undefined,
      start: e.start,
      end: e.end,
      allDay: e.allDay ?? false,
      color: e.color ?? undefined,
      status: e.status,
      teacherId: e.teacherId ?? undefined,
      classId: e.classId ?? undefined,
      subjectId: e.subjectId ?? undefined,
    },
  });
  return NextResponse.json(created, { status: 201 });
}
