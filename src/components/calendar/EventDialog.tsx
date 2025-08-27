// components/calendar/EventDialog.tsx
"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { eventSchema, EventSchema } from "@/lib/zod-event";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

type Props = {
  open: boolean;
  onClose: () => void;
  initial?: Partial<EventSchema>;
  onSubmit: (data: EventSchema) => Promise<void>;
  onDelete?: () => Promise<void>;
};

export default function EventDialog({ open, onClose, initial, onSubmit, onDelete }: Props) {
  const form = useForm<EventSchema>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: "",
      description: "",
      start: initial?.start ?? new Date(),
      end: initial?.end ?? new Date(),
      allDay: initial?.allDay ?? false,
      color: initial?.color ?? "#3B82F6",
      status: initial?.status ?? "CONFIRMED",
      teacherId: initial?.teacherId ?? undefined,
      classId: initial?.classId ?? undefined,
      subjectId: initial?.subjectId ?? undefined,
    },
  });

  useEffect(() => {
    // reset when initial changes (open edit vs create)
    if (initial) form.reset({ ...form.getValues(), ...initial } as any);
  }, [initial]);

  return (
    <Dialog open={open} onOpenChange={(v) => (!v ? onClose() : null)}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{initial?.id ? "Edit Event" : "Create Event"}</DialogTitle>
        </DialogHeader>

        <form
          className="space-y-3"
          onSubmit={form.handleSubmit(async (values) => {
            await onSubmit(values);
            onClose();
          })}
        >
          <div>
            <label className="block mb-1">Title / ចំណងជើង</label>
            <Input {...form.register("title")} />
          </div>

          <div>
            <label className="block mb-1">Description / ពិពណ៌នា</label>
            <Textarea rows={3} {...form.register("description")} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block mb-1">Start</label>
              <Input type="datetime-local" {...form.register("start", { valueAsDate: true })} />
            </div>
            <div>
              <label className="block mb-1">End</label>
              <Input type="datetime-local" {...form.register("end", { valueAsDate: true })} />
            </div>
          </div>

          <div>
            <label className="block mb-1">Color</label>
            <Input type="color" {...form.register("color")} />
          </div>

          <div className="flex gap-2 justify-end pt-2">
            {initial?.id && onDelete && (
              <Button type="button" variant="destructive" onClick={async () => { await onDelete(); onClose(); }}>
                Delete
              </Button>
            )}
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">{initial?.id ? "Save" : "Create"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
