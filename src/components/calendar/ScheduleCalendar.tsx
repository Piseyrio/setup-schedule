// components/calendar/ScheduleCalendar.tsx
"use client";

import { useEffect, useState } from "react";
import {
  Calendar as RBCalendar,
  Views,
  dateFnsLocalizer,
  Event as RBCEvent,
  type EventProps,
  type Formats,
} from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import EventDialog from "./EventDialog";
import type { EventSchema } from "@/lib/zod-event";
import { enUS } from "date-fns/locale";

const locales = { "en-US": enUS };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }), // Monday
  getDay,
  locales,
});

// Shape for RBC
type CalEvent = {
  id: number;
  title: string;
  description?: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  color?: string;
};
// 1) One source of truth for time format
const TIME_FMT_24H = "HH:mm a"; // change to "h:mm a" for 12-hour (e.g., 2:30 PM)

const formats: Formats = {
  // left gutter times
  timeGutterFormat: (date, _c, l) => l.format(date, TIME_FMT_24H),

  // the little chip text RBC generates in week/day/agenda tooltips, etc.
  eventTimeRangeFormat: ({ start, end }, _c, l) =>
    `${l.format(start, TIME_FMT_24H)}–${l.format(end, TIME_FMT_24H)}`,
  agendaTimeRangeFormat: ({ start, end }, _c, l) =>
    `${l.format(start, TIME_FMT_24H)}–${l.format(end, TIME_FMT_24H)}`,

  // optional: headers look nicer
  dayHeaderFormat: (date, _c, l) => l.format(date, "EEE d MMM"),
  dayRangeHeaderFormat: ({ start, end }, _c, l) =>
    `${l.format(start, "EEE d MMM")} – ${l.format(end, "EEE d MMM")}`,
};

function fmtTime(d: Date) {
  return format(d, TIME_FMT_24H); // or "h:mm a" for 12h
}

function EventCell({ event }: EventProps<CalEvent>) {
  const isAllDay = !!event.allDay;
  return (
    <div className="leading-tight">
      <div className="font-medium">{event.title}</div>
      {event.description ? (
        <div className="text-xs opacity-80 overflow-hidden text-ellipsis whitespace-nowrap">
          {event.description}
          {!isAllDay && (
            <div className="text-[11px] opacity-80">
              {fmtTime(event.start)}–{fmtTime(event.end)}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
export default function ScheduleCalendar() {
  const [events, setEvents] = useState<CalEvent[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<EventSchema> | undefined>(
    undefined
  );

  // load events
  useEffect(() => {
    (async () => {
      const res = await fetch("/api/events");
      const data = await res.json();
      setEvents(
        data.map((e: any) => ({
          id: e.id,
          title: e.title,
          description: e.description,
          start: new Date(e.start),
          end: new Date(e.end),
          allDay: e.allDay,
          color: e.color ?? "#3B82F6",
        }))
      );
    })();
  }, []);

  // color style per event
  const eventPropGetter = (event: CalEvent) => ({
    style: { backgroundColor: event.color, borderRadius: 12, border: "none" },
  });

  // Click on empty slot -> create
  const handleSelectSlot = ({ start, end }: { start: Date; end: Date }) => {
    setEditing({ start, end });
    setDialogOpen(true);
  };

  // Click on event -> edit
  const handleSelectEvent = (e: CalEvent) => {
    setEditing({
      id: e.id,
      title: e.title,
      description: e.description,
      start: e.start,
      end: e.end,
      color: e.color,
    });
    setDialogOpen(true);
  };

  // Create
  const create = async (payload: EventSchema) => {
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const created = await res.json();
    setEvents((prev) => [
      ...prev,
      {
        id: created.id,
        title: created.title,
        description: created.description ?? "",
        start: new Date(created.start),
        end: new Date(created.end),
        allDay: created.allDay,
        color: created.color ?? "#3B82F6",
      },
    ]);
  };

  // Update
  const update = async (id: number, patch: Partial<EventSchema>) => {
    const res = await fetch(`/api/events/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const updated = await res.json();
    setEvents((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              ...updated,
              start: new Date(updated.start),
              end: new Date(updated.end),
            }
          : e
      )
    );
  };

  // Delete
  const remove = async (id: number) => {
    await fetch(`/api/events/${id}`, { method: "DELETE" });
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <div className="p-4 rounded-xl bg-background border">
      <RBCalendar
        localizer={localizer}
        events={events}
        defaultView={Views.WEEK}
        views={[Views.DAY, Views.WEEK, Views.MONTH]}
        selectable
        popup
        formats={formats} // 👈 unified time formatting
        showMultiDayTimes // show times on multi-day events
        step={30} // 30-min grid
        timeslots={2}
        style={{ height: "90vh" }}
        onSelectSlot={handleSelectSlot}
        onSelectEvent={handleSelectEvent}
        eventPropGetter={eventPropGetter}
        components={{ event: EventCell }}
        tooltipAccessor={(e: CalEvent) =>
          e.description ? `${e.title}-${e.description}` : e.title
        }
        messages={{
          next: "Next",
          previous: "Prev",
          today: "Today",
          month: "Month",
          week: "Week",
          day: "Day",
          showMore: (total) => `Show more (+${total})`,
          // Khmer quick labels
          date: "កាលបរិច្ឆេទ",
          time: "ម៉ោង",
        }}
        // Drag & drop (basic): update when moved/resized
        // resizable
        // onEventDrop={({ event, start, end }) => update((event as CalEvent).id, { start, end })}
        // onEventResize={({ event, start, end }) => update((event as CalEvent).id, { start, end })}
      />

      <EventDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        initial={editing}
        onSubmit={async (values) => {
          if (editing?.id) {
            await update(editing.id, values);
          } else {
            await create(values);
          }
        }}
        onDelete={
          editing?.id
            ? async () => {
                await remove(editing.id!);
              }
            : undefined
        }
      />
    </div>
  );
}
