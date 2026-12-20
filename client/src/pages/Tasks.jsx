import { useCallback, useEffect, useState } from "react";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../services/taskService";

import TaskCard from "../components/TaskCard";
import TaskSummary from "../components/TaskSummary";
import ConfirmDialog from "../components/ConfirmDialog";
import TaskFormModal from "../components/TaskFormModal";

function Tasks() {
  // Stores tasks received from the backend
  const [tasks, setTasks] = useState([]);

  // Tracks initial loading state
  const [isLoading, setIsLoading] = useState(true);

  // Stores initial task-fetching errors
  const [error, setError] = useState("");

  // Stores errors from task actions like toggle and delete
  const [actionError, setActionError] = useState("");

  // Controls the create-task form
  const [showForm, setShowForm] = useState(false);

  // Stores new task details
  const [formData, setFormData] = useState({
    title: "",
    description: "",
  });

  // Tracks task creation request
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Stores task creation errors
  const [formError, setFormError] = useState("");

  // Tracks which task is being updated
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  // Stores the task selected for deletion
  const [taskToDelete, setTaskToDelete] = useState(null);

  // Tracks the delete request
  const [isDeleting, setIsDeleting] = useState(false);

  // Stores deletion errors
  const [deleteError, setDeleteError] = useState("");

  // Fetch tasks again when Retry is clicked
  const fetchTasks = useCallback(async () => {
    setError("");
    setIsLoading(true);

    try {
      const data = await getTasks();
      setTasks(data.tasks);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load tasks. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch tasks when the page first loads
  useEffect(() => {
    let isActive = true;

    async function loadTasks() {
      try {
        const data = await getTasks();

        if (isActive) {
          setTasks(data.tasks);
          setError("");
        }
      } catch (err) {
        if (isActive) {
          setError(
            err.response?.data?.message ||
              "Unable to load tasks. Please try again.",
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadTasks();

    // Prevent state updates after unmount
    return () => {
      isActive = false;
    };
  }, []);

  // Update form values
  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));

    setFormError("");
  }

  // Create a new task
  async function handleSubmit(e) {
    e.preventDefault();

    if (!formData.title.trim()) {
      setFormError("Please enter a task title.");
      return;
    }

    setIsSubmitting(true);
    setFormError("");

    try {
      const data = await createTask({
        title: formData.title.trim(),
        description: formData.description.trim(),
      });

      // Add the new task to the beginning of the list
      setTasks((prevTasks) => [data.task, ...prevTasks]);

      // Reset the form
      setFormData({
        title: "",
        description: "",
      });

      setShowForm(false);
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          "Unable to create task. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // Toggle task completion status
  async function handleToggleCompleted(task) {
    setActionError("");
    setUpdatingTaskId(task._id);

    try {
      const data = await updateTask(task._id, {
        completed: !task.completed,
      });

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
    setActionError("");

    try {
      await deleteTask(taskToDelete._id);

      // Remove the task only after successful deletion
      setTasks((prevTasks) =>
        prevTasks.filter((task) => task._id !== taskToDelete._id),
      );

      setTaskToDelete(null);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to delete task. Please try again.";

      setDeleteError(message);
      setActionError(message);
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

  // Close form and reset its values
  function handleCancel() {
    setShowForm(false);

    setFormData({
      title: "",
      description: "",
    });

    setFormError("");
  }

  // Calculate task summary
  const completedTasks = tasks.filter((task) => task.completed).length;

  const pendingTasks = tasks.length - completedTasks;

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
            onClick={() => setShowForm(true)}
            className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700 sm:w-auto"
          >
            + Add Task
          </button>
        </div>

        {/* Task summary cards */}
        <TaskSummary
          total={tasks.length}
          pending={pendingTasks}
          completed={completedTasks}
        />

        {/* Create Task Form */}
        <TaskFormModal
          isOpen={showForm}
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
                onClick={fetchTasks}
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
                  onToggle={handleToggleCompleted}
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
