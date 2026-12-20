// Counts only the tasks currently loaded in the page.
// Replaced by the stats API on Day 17.
function TaskSummary({ total, pending, completed }) {
  return (
    <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
      {/* Total tasks */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-slate-500">Total tasks</p>

        <p className="mt-2 text-2xl font-bold text-slate-900">{total}</p>
      </div>

      {/* Pending tasks */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-slate-500">Pending</p>

        <p className="mt-2 text-2xl font-bold text-blue-600">{pending}</p>
      </div>

      {/* Completed tasks */}
      <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:col-span-1">
        <p className="text-sm text-slate-500">Completed</p>

        <p className="mt-2 text-2xl font-bold text-green-600">{completed}</p>
      </div>
    </div>
  );
}

export default TaskSummary;