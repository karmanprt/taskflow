import { useEffect, useState } from "react";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../services/taskService";
import { toDateInputValue } from "../utils/taskOptions";

import TaskCard from "../components/TaskCard";
import TaskSummary from "../components/TaskSummary";
import ConfirmDialog from "../components/ConfirmDialog";
import TaskFormModal from "../components/TaskFormModal";

// Starting values for a new task
const EMPTY_FORM = {
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
  dueDate: "",
};

function Tasks() {
  // Stores tasks received from the backend
  const [tasks, setTasks] = useState([]);

  // Tracks initial loading state
  const [isLoading, setIsLoading] = useState(true);

  // Stores initial task-fetching errors
  const [error, setError] = useState("");

  // Changing this number re-runs the load effect (used by Retry)
  const [reloadKey, setReloadKey] = useState(0);

  // Stores errors from task actions like status change and delete
  const [actionError, setActionError] = useState("");

  // Controls the create/edit form
  const [showForm, setShowForm] = useState(false);

  // The task being edited (null means the form is creating a new task)
  const [editingTask, setEditingTask] = useState(null);

  // Stores the form values
  const [formData, setFormData] = useState(EMPTY_FORM);

  // Tracks the create/update request
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Stores form errors
  const [formError, setFormError] = useState("");

  // Tracks which task's status is being changed
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  // Stores the task selected for deletion
  const [taskToDelete, setTaskToDelete] = useState(null);

  // Tracks the delete request
  const [isDeleting, setIsDeleting] = useState(false);

  // Stores deletion errors
  const [deleteError, setDeleteError] = useState("");

  // Load tasks on first render, and again whenever reloadKey changes
  useEffect(() => {
    let ignore = false;

    async function loadTasks() {
      try {
        const data = await getTasks();

        if (ignore) return;
        setTasks(data.tasks);
        setError("");
      } catch (err) {
        if (ignore) return;
        setError(
          err.response?.data?.message ||
            "Unable to load tasks. Please try again.",
        );
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadTasks();

    // Prevent state updates after unmount (or when the effect re-runs)
    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  // Retry after a failed load
  function handleRetry() {
    setError("");
    setIsLoading(true);
    setReloadKey((key) => key + 1);
  }

  // Update form values
  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));

    setFormError("");
  }

  // Close the form and clear everything in it
  function resetForm() {
    setShowForm(false);
    setEditingTask(null);
    setFormData(EMPTY_FORM);
    setFormError("");
  }

  // Open the form to create a new task
  function openCreateForm() {
    // Already creating: keep whatever the user has typed
    if (showForm && !editingTask) return;

    setEditingTask(null);
    setFormData(EMPTY_FORM);
    setFormError("");
    setShowForm(true);
  }

  // Open the form to edit an existing task
  function openEditForm(task) {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || "",
      status: task.status ?? "todo",
      priority: task.priority ?? "medium",
      dueDate: toDateInputValue(task.dueDate),
    });
    setFormError("");
    setShowForm(true);
  }

  // User-initiated close (Cancel, ×, Esc, backdrop click)
  function handleCancel() {
    if (isSubmitting) return;

    resetForm();
  }

  // Create a new task or save changes to an existing one
  async function handleSubmit(e) {
    e.preventDefault();

    const title = formData.title.trim();
    const description = formData.description.trim();
    const { status, priority, dueDate } = formData;

    if (!title) {
      setFormError("Please enter a task title.");
      return;
    }

    // Editing with no changes: close without sending a request
    if (
      editingTask &&
      title === editingTask.title &&
      description === (editingTask.description || "") &&
      status === (editingTask.status ?? "todo") &&
      priority === (editingTask.priority ?? "medium") &&
      dueDate === toDateInputValue(editingTask.dueDate)
    ) {
      resetForm();
      return;
    }

    // An empty date field means "no due date"
    const payload = {
      title,
      description,
      status,
      priority,
      dueDate: dueDate || null,
    };

    setIsSubmitting(true);
    setFormError("");

    try {
      if (editingTask) {
        const data = await updateTask(editingTask._id, payload);

        // Replace the edited task in the list
        setTasks((prevTasks) =>
          prevTasks.map((item) =>
            item._id === editingTask._id ? data.task : item,
          ),
        );
      } else {
        const data = await createTask(payload);

        // Add the new task to the beginning of the list
        setTasks((prevTasks) => [data.task, ...prevTasks]);
      }

      resetForm();
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          (editingTask
            ? "Unable to update task. Please try again."
            : "Unable to create task. Please try again."),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // Change a task's status from the card's dropdown
  async function handleStatusChange(task, status) {
    if (status === task.status) return;

    setActionError("");
    setUpdatingTaskId(task._id);

    try {
      const data = await updateTask(task._id, { status });

      // Replace the updated task in the list
      setTasks((prevTasks) =>
        prevTasks.map((item) => (item._id === task._id ? data.task : item)),
      );
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          "Unable to update task. Please try again.",
      );
    } finally {
      setUpdatingTaskId(null);
    }
  }

  // Open the delete confirmation dialog
  function handleDeleteClick(task) {
    setTaskToDelete(task);
    setDeleteError("");
  }

  // Delete the selected task
  async function handleConfirmDelete() {
    if (!taskToDelete) return;

    setIsDeleting(true);
    setDeleteError("");

    try {
      await deleteTask(taskToDelete._id);

      // Remove the task only after successful deletion
      setTasks((prevTasks) =>
        prevTasks.filter((task) => task._id !== taskToDelete._id),
      );

      // If that task was open in the edit form, close the form
      if (editingTask?._id === taskToDelete._id) {
        resetForm();
      }

      setTaskToDelete(null);
    } catch (err) {
      setDeleteError(
        err.response?.data?.message ||
          "Unable to delete task. Please try again.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  // Close delete confirmation dialog
  function handleCancelDelete() {
    if (isDeleting) return;

    setTaskToDelete(null);
    setDeleteError("");
  }

  // Calculate task summary by status
  const todoCount = tasks.filter(
    (task) => (task.status ?? "todo") === "todo",
  ).length;
  const inProgressCount = tasks.filter(
    (task) => task.status === "in-progress",
  ).length;
  const doneCount = tasks.filter((task) => task.status === "done").length;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        {/* Page heading and Add Task button */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-blue-600">YOUR WORKSPACE</p>

            <h1 className="mt-1 text-3xl font-bold text-slate-900">My Tasks</h1>

            <p className="mt-1 text-sm text-slate-500">
              Stay organized and make progress every day.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700 sm:w-auto"
          >
            + Add Task
          </button>
        </div>

        {/* Task summary cards */}
        <TaskSummary
          total={tasks.length}
          todo={todoCount}
          inProgress={inProgressCount}
          done={doneCount}
        />

        {/* Create / edit form */}
        <TaskFormModal
          isOpen={showForm}
          isEditing={Boolean(editingTask)}
          editingId={editingTask?._id ?? null}
          onClose={handleCancel}
          onSubmit={handleSubmit}
          formData={formData}
          onChange={handleChange}
          submitting={isSubmitting}
          error={formError}
        />

        {/* Task list */}
        <section className="mt-8">
          <h2 className="mb-4 text-xl font-bold text-slate-900">
            Your task list
          </h2>

          {/* Task action error banner */}
          {actionError && (
            <div
              className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
              role="alert"
            >
              <p className="text-sm text-red-700">{actionError}</p>

              <button
                type="button"
                onClick={() => setActionError("")}
                aria-label="Dismiss error"
                className="shrink-0 rounded px-2 text-lg leading-none text-red-600 hover:bg-red-100"
              >
                ×
              </button>
            </div>
          )}

          {/* Loading state */}
          {isLoading ? (
            <p className="py-10 text-center text-slate-500">
              Loading your tasks...
            </p>
          ) : error ? (
            <div className="rounded-xl bg-white p-6 text-center">
              <p className="text-red-500" role="alert">
                {error}
              </p>

              <button
                type="button"
                onClick={handleRetry}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white"
              >
                Try Again
              </button>
            </div>
          ) : tasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
              <h3 className="text-lg font-semibold text-slate-800">
                No tasks yet
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Create your first task and get started.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onStatusChange={handleStatusChange}
                  onEdit={openEditForm}
                  onDelete={handleDeleteClick}
                  updating={updatingTaskId === task._id}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        message={
          taskToDelete
            ? `Are you sure you want to delete "${taskToDelete.title}"? This action cannot be undone.`
            : ""
        }
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
        isDeleting={isDeleting}
        error={deleteError}
      />
    </main>
  );
}

export default Tasks;