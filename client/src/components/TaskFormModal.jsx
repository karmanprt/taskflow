import { useEffect, useRef } from "react";
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from "../utils/taskOptions";

const fieldClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function TaskFormModal({
  isOpen,
  isEditing,
  editingId,
  onClose,
  onSubmit,
  formData,
  onChange,
  submitting,
  error,
}) {
  const titleRef = useRef(null);
  const onCloseRef = useRef(onClose);

  // Keep the latest onClose without re-running the effects below
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // While open: close on Escape.
  // On close: give focus back to the element that opened the form.
  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement;

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        onCloseRef.current();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);

  // Focus the title when the form opens, and again when another task is
  // chosen for editing while the form is already open
  useEffect(() => {
    if (isOpen) {
      titleRef.current?.focus();
    }
  }, [isOpen, editingId]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end bg-slate-950/50 md:relative md:inset-auto md:mt-8 md:block md:bg-transparent"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-heading"
        className="max-h-[90svh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl md:max-h-none md:rounded-2xl md:border md:border-slate-200 md:shadow-sm"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2
              id="task-form-heading"
              className="text-xl font-bold text-slate-900"
            >
              {isEditing ? "Edit task" : "Create a task"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {isEditing
                ? "Update the details of this task."
                : "Add something you want to accomplish."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="rounded-full p-2 text-xl text-slate-500 hover:bg-slate-100"
          >
            ×
          </button>
        </div>

        <form onSubmit={onSubmit}>
          {/* Task title */}
          <div className="mb-5">
            <label
              htmlFor="title"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Task title
            </label>

            <input
              ref={titleRef}
              id="title"
              name="title"
              type="text"
              value={formData.title}
              onChange={onChange}
              placeholder="What needs to be done?"
              className={fieldClass}
            />
          </div>

          {/* Task description */}
          <div className="mb-5">
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Description
              <span className="ml-2 font-normal text-slate-400">
                (Optional)
              </span>
            </label>

            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={onChange}
              placeholder="Add some details..."
              rows={3}
              className={`${fieldClass} resize-y`}
            />
          </div>

          {/* Status, priority and due date */}
          <div className="mb-5 grid gap-5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="status"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Status
              </label>

              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={onChange}
                className={fieldClass}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="priority"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Priority
              </label>

              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={onChange}
                className={fieldClass}
              >
                {PRIORITY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="dueDate"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Due date
                <span className="ml-2 font-normal text-slate-400">
                  (Optional)
                </span>
              </label>

              <input
                id="dueDate"
                name="dueDate"
                type="date"
                value={formData.dueDate}
                onChange={onChange}
                className={fieldClass}
              />
            </div>
          </div>

          {/* Reserved error space */}
          <div className="mb-4 min-h-6">
            {error && (
              <p className="text-sm text-red-500" role="alert">
                {error}
              </p>
            )}
          </div>

          {/* Form buttons */}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl border border-slate-300 px-5 py-3 font-medium text-slate-700 hover:bg-slate-50 sm:w-auto"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {submitting
                ? isEditing
                  ? "Saving..."
                  : "Creating..."
                : isEditing
                  ? "Save changes"
                  : "Create Task"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default TaskFormModal;