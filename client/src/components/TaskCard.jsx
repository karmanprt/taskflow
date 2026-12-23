import {
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  formatDueDate,
  getOption,
  isOverdue,
} from "../utils/taskOptions";

function TaskCard({ task, onStatusChange, onEdit, onDelete, updating }) {
  const status = getOption(STATUS_OPTIONS, task.status);
  const priority = getOption(PRIORITY_OPTIONS, task.priority);
  const overdue = isOverdue(task);
  const isDone = task.status === "done";

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      {/* Task details and actions */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3
            className={`wrap-break-word font-semibold ${
              isDone ? "text-slate-400 line-through" : "text-slate-900"
            }`}
          >
            {task.title}
          </h3>

          {task.description && (
            <p className="mt-2 wrap-break-word text-sm text-slate-600">
              {task.description}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit ${task.title}`}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Edit
          </button>

          <button
            type="button"
            onClick={() => onDelete(task)}
            aria-label={`Delete ${task.title}`}
            className="rounded-lg border border-red-300 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Badges and status control */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${status.badge}`}
          >
            {status.label}
          </span>

          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${priority.badge}`}
          >
            {priority.label} priority
          </span>

          {task.dueDate && (
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                overdue
                  ? "bg-red-100 text-red-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {overdue ? "Overdue · " : "Due "}
              {formatDueDate(task.dueDate)}
            </span>
          )}
        </div>

        <select
          value={task.status ?? "todo"}
          onChange={(e) => onStatusChange(task, e.target.value)}
          disabled={updating}
          aria-label={`Change status of ${task.title}`}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </article>
  );
}

export default TaskCard;