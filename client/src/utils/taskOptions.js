// Options shown in dropdowns, with the badge colours for each value
export const STATUS_OPTIONS = [
  { value: "todo", label: "To do", badge: "bg-slate-100 text-slate-700" },
  {
    value: "in-progress",
    label: "In progress",
    badge: "bg-blue-100 text-blue-700",
  },
  { value: "done", label: "Done", badge: "bg-green-100 text-green-700" },
];

export const PRIORITY_OPTIONS = [
  { value: "low", label: "Low", badge: "bg-slate-100 text-slate-600" },
  { value: "medium", label: "Medium", badge: "bg-amber-100 text-amber-700" },
  { value: "high", label: "High", badge: "bg-red-100 text-red-700" },
];

// Find the option for a value (falls back to the first one for old data)
export function getOption(options, value) {
  return options.find((option) => option.value === value) ?? options[0];
}

// "2026-12-25T00:00:00.000Z" -> "2026-12-25" (the format <input type="date"> uses)
export function toDateInputValue(isoString) {
  return isoString ? isoString.slice(0, 10) : "";
}

// "2026-12-25T00:00:00.000Z" -> "25 Dec 2026".
// Due dates are date-only, so format in UTC to avoid shifting the day.
export function formatDueDate(isoString) {
  if (!isoString) return "";

  return new Date(isoString).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

// A task is overdue when its due date is before today and it is not done
export function isOverdue(task) {
  if (!task.dueDate || task.status === "done") return false;

  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  // YYYY-MM-DD strings compare correctly as text
  return task.dueDate.slice(0, 10) < today;
}