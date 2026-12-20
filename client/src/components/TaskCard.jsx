function TaskCard({ task, onToggle, onEdit, onDelete, updating }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      {/* Task details and actions */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3
            className={`wrap-break-word font-semibold ${
              task.completed ? "text-slate-400 line-through" : "text-slate-900"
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

      {/* Task status and completion action */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            task.completed
              ? "bg-green-100 text-green-700"
              : "bg-blue-100 text-blue-700"
          }`}
        >
          {task.completed ? "Completed" : "Pending"}
        </span>

        <button
          type="button"
          onClick={() => onToggle(task)}
          disabled={updating}
          className={`rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            task.completed
              ? "border border-slate-300 text-slate-600 hover:bg-slate-100"
              : "bg-green-600 text-white hover:bg-green-700"
          }`}
        >
          {updating
            ? "Updating..."
            : task.completed
              ? "Mark as Pending"
              : "Mark as Completed"}
        </button>
      </div>
    </article>
  );
}

export default TaskCard;