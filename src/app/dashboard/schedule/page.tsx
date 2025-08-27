// app/dashboard/schedule/page.tsx

import ScheduleCalendar from "@/components/calendar/ScheduleCalendar";

export default function SchedulePage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Schedule</h1>
      <ScheduleCalendar />
    </div>
  );
}
