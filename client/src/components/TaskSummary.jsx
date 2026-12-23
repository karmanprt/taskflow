// Counts only the tasks currently loaded in the page.
// Replaced by the stats API on Day 17.
function TaskSummary({ total, todo, inProgress, done }) {
  const cards = [
    { label: "Total tasks", value: total, color: "text-slate-900" },
    { label: "To do", value: todo, color: "text-slate-600" },
    { label: "In progress", value: inProgress, color: "text-blue-600" },
    { label: "Done", value: done, color: "text-green-600" },
  ];

  return (
    <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <p className="text-sm text-slate-500">{card.label}</p>

          <p className={`mt-2 text-2xl font-bold ${card.color}`}>
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}

export default TaskSummary;