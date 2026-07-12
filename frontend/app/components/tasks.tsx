import { getTasks } from "@/app/lib/store";
import type { Task } from "@/app/lib/types";

const dayGradients = [
  "from-violet-500/20 via-fuchsia-500/10 to-transparent",
  "from-cyan-500/20 via-blue-500/10 to-transparent",
  "from-emerald-500/20 via-teal-500/10 to-transparent",
  "from-rose-500/20 via-pink-500/10 to-transparent",
  "from-amber-500/20 via-orange-500/10 to-transparent",
];

const taskColors = [
  "border-l-violet-400 bg-violet-500/5",
  "border-l-cyan-400 bg-cyan-500/5",
  "border-l-emerald-400 bg-emerald-500/5",
  "border-l-rose-400 bg-rose-500/5",
  "border-l-amber-400 bg-amber-500/5",
];

function getDayLabel(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function isToday(dateStr: string): boolean {
  const today = new Date();
  const d = new Date(dateStr);
  return (
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  );
}

export default async function Tasks() {
  const tasks: Task[] = await getTasks();

  const grouped = tasks.reduce<Record<string, Task[]>>((acc, task) => {
    (acc[task.date] ??= []).push(task);
    return acc;
  }, {});

  const sortedDates = Object.keys(grouped).sort();
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="w-full space-y-6">
      <div className="rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-white/40">Overall Progress</p>
            <p className="text-2xl font-bold text-white">{progress}%</p>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-emerald-400">{completedTasks} done</span>
            <span className="text-white/30">|</span>
            <span className="text-white/50">{totalTasks} total</span>
          </div>
        </div>
        <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 transition-all duration-1000"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {sortedDates.length === 0 && (
        <div className="text-center py-16">
          <div className="text-5xl mb-4 opacity-30">📋</div>
          <p className="text-white/40 text-lg">No tasks yet. Start your journey!</p>
        </div>
      )}

      {sortedDates.map((date, dayIndex) => {
        const tasksForDay = grouped[date];
        const dayCompleted = tasksForDay.filter((t) => t.completed).length;
        const today = isToday(date);

        return (
          <div
            key={date}
            className={`rounded-2xl border ${
              today ? "border-violet-500/40" : "border-white/10"
            } bg-gradient-to-br ${dayGradients[dayIndex % dayGradients.length]} backdrop-blur-sm overflow-hidden`}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 text-sm font-bold text-white/60">
                  {dayIndex + 1}
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">
                    {getDayLabel(date)}
                    {today && (
                      <span className="ml-2 text-[10px] uppercase tracking-wider text-violet-400 font-medium">
                        Today
                      </span>
                    )}
                  </p>
                  <p className="text-[11px] text-white/30">{tasksForDay.length} tasks</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="flex -space-x-1">
                  {tasksForDay.slice(0, 4).map((_, i) => (
                    <div
                      key={i}
                      className="w-1.5 h-1.5 rounded-full bg-white/20"
                    />
                  ))}
                </div>
                <span className="text-xs text-white/40 ml-2">
                  {dayCompleted}/{tasksForDay.length}
                </span>
              </div>
            </div>

            <div className="p-3 space-y-2">
              {tasksForDay.map((task, i) => (
                <div
                  key={i}
                  className={`flex items-start gap-3 p-3 rounded-xl border-l-2 ${taskColors[i % taskColors.length]} ${
                    task.completed ? "opacity-60" : ""
                  }`}
                >
                  <div
                    className={`flex-shrink-0 w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center transition-all ${
                      task.completed
                        ? "border-emerald-400 bg-emerald-400/20"
                        : "border-white/20"
                    }`}
                  >
                    {task.completed && (
                      <svg className="w-3 h-3 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${task.completed ? "text-white/40 line-through" : "text-white"}`}>
                      {task.task}
                    </p>
                    {task.description && (
                      <p className={`text-xs mt-0.5 ${task.completed ? "text-white/20" : "text-white/40"}`}>
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
