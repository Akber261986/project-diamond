'use client';

import { useEffect, useState, useCallback } from "react";
import type {
  Task, DailyScore, JournalEntry,
  ParkingLotItem, WeeklyReview,
} from "@/app/lib/types";
import {
  START_DATE, TOTAL_DAYS, SCORE_CATEGORIES,
  getDayNumber, getRemainingDays, getEndDate,
  isGreenDay, getStreak,
} from "@/app/lib/types";

// ─── Helpers ───
function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" });
}

function todayISO() {
  return new Date().toISOString().split("T")[0];
}

function getWeekNumber(): number {
  const start = new Date(START_DATE);
  const now = new Date();
  const diff = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Math.floor(diff / 7) + 1;
}

function isSunday(): boolean {
  return new Date().getDay() === 0;
}

// ─── Section Card wrapper ───
function Section({ title, emoji, children, className = "" }: { title: string; emoji: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 p-5 ${className}`}>
      <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-4 flex items-center gap-2">
        <span>{emoji}</span> {title}
      </h3>
      {children}
    </div>
  );
}

// ─── Main Dashboard ───
export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [scores, setScores] = useState<DailyScore[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [parkingLot, setParkingLot] = useState<ParkingLotItem[]>([]);
  const [reviews, setReviews] = useState<WeeklyReview[]>([]);
  const [loading, setLoading] = useState(true);

  // UI state
  const [showJournal, setShowJournal] = useState(false);
  const [showSOS, setShowSOS] = useState(false);
  const [sosIdea, setSosIdea] = useState("");
  const [parkingCount, setParkingCount] = useState(0);
  const [sosStep, setSosStep] = useState<"idea" | "confirm">("idea");
  const [showParkingNotif, setShowParkingNotif] = useState(false);

  const dayNum = getDayNumber();
  const remaining = getRemainingDays();
  const endDate = getEndDate();
  const today = todayISO();

  const todayScore: DailyScore | undefined = scores.find((s) => s.date === today);
  const greenDayScore: DailyScore = todayScore ?? {
    date: today, deepWork: false, fiverr: false,
    linkedIn: false, portfolio: false, learning: false,
  };
  const streak = getStreak(scores);

  const todayTasks = tasks.filter((t) => t.date === today);
  const todayCompleted = todayTasks.filter((t) => t.completed).length;

  const weekNum = getWeekNumber();
  const weekReview = reviews.find((r) => r.week === weekNum);

  const load = useCallback(async () => {
    const [t, s, j, p, r] = await Promise.all([
      fetch("/api/tasks").then((r) => r.json()),
      fetch("/api/daily-score").then((r) => r.json()),
      fetch("/api/journal").then((r) => r.json()),
      fetch("/api/parking-lot").then((r) => r.json()),
      fetch("/api/weekly-review").then((r) => r.json()),
    ]);
    setTasks(t);
    setScores(s);
    setJournal(j);
    setParkingLot(p);
    setReviews(r);
    setParkingCount(p.length);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function toggleScore(key: string, value: boolean) {
    const updated = { ...greenDayScore, [key]: value };
    await fetch("/api/daily-score", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    });
    setScores((prev) => {
      const idx = prev.findIndex((s) => s.date === today);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = updated;
        return copy;
      }
      return [...prev, updated];
    });
  }

  async function saveJournal(data: JournalEntry) {
    await fetch("/api/journal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setJournal((prev) => {
      const idx = prev.findIndex((e) => e.date === data.date);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = data;
        return copy;
      }
      return [...prev, data];
    });
    setShowJournal(false);
  }

  async function saveParkingLot(idea: string) {
    const item: ParkingLotItem = { idea, dateAdded: today };
    await fetch("/api/parking-lot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    setParkingLot((prev) => [...prev, item]);
    setParkingCount((c) => c + 1);
    setShowParkingNotif(true);
    setTimeout(() => setShowParkingNotif(false), 4000);
  }

  async function saveReview(data: WeeklyReview) {
    await fetch("/api/weekly-review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setReviews((prev) => {
      const idx = prev.findIndex((r) => r.week === data.week);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = data;
        return copy;
      }
      return [...prev, data];
    });
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const completedCount = Object.entries(greenDayScore)
    .filter(([k, v]) => k !== "date" && v).length;

  return (
    <div className="w-full space-y-5">
      {/* ═══ HEADER ═══ */}
      <div className="rounded-2xl bg-gradient-to-br from-violet-600/20 via-fuchsia-600/10 to-cyan-600/20 border border-violet-500/30 p-6 text-center">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-violet-200 via-fuchsia-200 to-cyan-200 bg-clip-text text-transparent">
          Project Diamond
        </h1>
        <p className="text-white/40 text-sm mt-2">
          {fmtDate(START_DATE)} — {fmtDate(endDate)}
        </p>
        <div className="flex items-center justify-center gap-8 mt-4">
          <div>
            <p className="text-3xl font-bold text-white">{dayNum}</p>
            <p className="text-[11px] text-white/40 uppercase tracking-wider">Day / {TOTAL_DAYS}</p>
          </div>
          <div className="w-px h-10 bg-white/10" />
          <div>
            <p className="text-3xl font-bold text-emerald-400">{remaining}</p>
            <p className="text-[11px] text-white/40 uppercase tracking-wider">Days Left</p>
          </div>
        </div>
      </div>

      {/* ═══ DAILY SCORE ═══ */}
      <Section title="Daily Score" emoji="📊">
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex-1 h-2.5 rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 transition-all duration-500"
                style={{ width: `${(completedCount / 5) * 100}%` }}
              />
            </div>
            <span className="text-sm font-bold text-white w-8 text-right">{completedCount}/5</span>
          </div>
          {completedCount === 5 && (
            <p className="text-[11px] text-emerald-400 uppercase tracking-wider font-medium">Green Day 🟢</p>
          )}
        </div>
        <div className="space-y-2">
          {SCORE_CATEGORIES.map((cat) => {
            const checked = (greenDayScore as any)[cat.key] as boolean;
            return (
              <button
                key={cat.key}
                onClick={() => toggleScore(cat.key, !checked)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all text-left ${
                  checked
                    ? "border-emerald-500/30 bg-emerald-500/10"
                    : "border-white/5 bg-white/[0.02] hover:bg-white/[0.05]"
                }`}
              >
                <div
                  className={`flex-shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                    checked ? "bg-emerald-400 border-emerald-400" : "border-white/20"
                  }`}
                >
                  {checked && (
                    <svg className="w-3 h-3 text-[#0f0b1a]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <span className={`text-sm ${checked ? "text-white" : "text-white/50"}`}>{cat.label}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2 mt-4 text-xs text-white/30">
          <span>Today&apos;s Tasks: {todayCompleted}/{todayTasks.length}</span>
        </div>
      </Section>

      {/* ═══ STREAK ═══ */}
      <Section title="Streak" emoji="🔥">
        <div className="text-center">
          <p className="text-5xl font-bold text-orange-400">{streak}</p>
          <p className="text-sm text-white/40 mt-1">Day{streak !== 1 ? "s" : ""} Streak</p>
          <p className="text-xs text-white/20 mt-2 max-w-xs mx-auto">
            Streak todna psychologically bohot mushkil hota hai. Isi liye GitHub contributions itni addictive hoti hain.
          </p>
        </div>
      </Section>

      {/* ═══ DIAMOND METER ═══ */}
      <Section title="Diamond Meter" emoji="💎">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-white/50">Depth</span>
            <span className="text-white font-semibold">{dayNum} / {TOTAL_DAYS} Feet</span>
          </div>
          <div className="w-full h-3 rounded-full bg-white/5 overflow-hidden relative">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-cyan-300 transition-all duration-700 relative"
              style={{ width: `${(dayNum / TOTAL_DAYS) * 100}%` }}
            >
              {dayNum >= 90 && (
                <span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 text-lg animate-pulse">💎</span>
              )}
            </div>
          </div>
          <p className="text-center text-xs text-white/30 italic">Keep Digging.</p>
          {dayNum >= 90 && (
            <p className="text-center text-emerald-400 font-semibold animate-bounce">💎 Diamond Found! 🎉</p>
          )}
        </div>
      </Section>

      {/* ═══ CALENDAR ═══ */}
      <Section title="Calendar" emoji="📅">
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: dayNum }, (_, i) => {
            const d = new Date(START_DATE);
            d.setDate(d.getDate() + i);
            const iso = d.toISOString().split("T")[0];
            const score = scores.find((s) => s.date === iso);
            const green = score ? isGreenDay(score) : false;
            const isToday = iso === today;
            return (
              <div
                key={iso}
                className={`w-4 h-4 rounded-sm transition-all ${
                  isToday
                    ? "ring-2 ring-violet-400 ring-offset-1 ring-offset-transparent"
                    : ""
                } ${green ? "bg-emerald-500" : "bg-white/10"}`}
                title={`${iso}: ${green ? "Green" : "No data"}`}
              />
            );
          })}
        </div>
        <div className="flex items-center gap-4 mt-3 text-xs text-white/30">
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-emerald-500" /> Green</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-white/10" /> Incomplete</span>
        </div>
      </Section>

      {/* ═══ TASKS ═══ */}
      <Section title="Tasks" emoji="📋">
        {tasks.length === 0 ? (
          <p className="text-white/30 text-sm text-center py-4">No tasks yet. Add one!</p>
        ) : (
          (() => {
            const grouped = tasks.reduce<Record<string, Task[]>>((acc, t) => {
              (acc[t.date] ??= []).push(t);
              return acc;
            }, {});
            const sortedDates = Object.keys(grouped).sort().reverse();
            return (
              <div className="space-y-3">
                {sortedDates.map((date) => (
                  <div key={date}>
                    <p className="text-xs text-white/30 mb-1.5 font-medium">{fmtDate(date)}</p>
                    <div className="space-y-1.5">
                      {grouped[date].map((task, i) => (
                        <div
                          key={i}
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border-l-2 ${
                            task.completed
                              ? "border-l-emerald-500/50 bg-emerald-500/5 opacity-60"
                              : "border-l-violet-500/50 bg-white/[0.02]"
                          }`}
                        >
                          <span className={`text-sm ${task.completed ? "text-white/30 line-through" : "text-white/80"}`}>
                            {task.task}
                          </span>
                          <span className="ml-auto text-[11px] text-white/20">{task.completed ? "✅" : "⏳"}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            );
          })()
        )}
      </Section>

      {/* ═══ WEEKLY REVIEW ═══ */}
      <Section
        title={`Week ${weekNum} Review`}
        emoji="📈"
        className={isSunday() ? "border-amber-500/30" : ""}
      >
        {isSunday() && (
          <p className="text-[11px] text-amber-400 uppercase tracking-wider mb-3 font-medium">Time for your weekly review!</p>
        )}
        <WeeklyReviewForm
          week={weekNum}
          initial={weekReview}
          onSave={saveReview}
        />
      </Section>

      {/* ═══ DAILY JOURNAL ═══ */}
      <button
        onClick={() => setShowJournal(true)}
        className="w-full rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 p-5 text-left hover:bg-white/[0.07] transition-all group"
      >
        <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-1 flex items-center gap-2">
          <span>📝</span> Daily Journal
        </h3>
        <p className="text-white/30 text-sm group-hover:text-white/50 transition-colors">
          {journal.find((e) => e.date === today)
            ? "Tap to edit today's entry"
            : "What did you build today? Tap to write."}
        </p>
      </button>

      {/* ═══ SOS BUTTON (floating) ═══ */}
      <>
        <button
          onClick={() => { setShowSOS(true); setSosStep("idea"); setSosIdea(""); }}
          className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-br from-rose-500 to-orange-500 shadow-lg shadow-rose-500/30 flex items-center justify-center text-white text-2xl hover:scale-105 active:scale-95 transition-all z-40"
          title="I got a new idea!"
        >
          🚨
        </button>
        {parkingCount > 0 && (
          <div className="fixed bottom-24 right-6 bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl px-3 py-2 text-xs text-white/50 z-40">
            🅿️ {parkingCount}
          </div>
        )}
      </>

      {/* ═══ SOS MODAL ═══ */}
      {showSOS && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="rounded-2xl bg-[#1a1040] border border-white/10 p-6 w-full max-w-sm shadow-2xl">
            {sosStep === "idea" ? (
              <>
                <div className="text-3xl text-center mb-3">💡</div>
                <h3 className="text-lg font-bold text-white text-center mb-4">I got a new idea!</h3>
                <textarea
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 outline-none focus:border-rose-500/50 transition-all resize-none text-sm"
                  rows={3}
                  placeholder="What's on your mind?"
                  value={sosIdea}
                  onChange={(e) => setSosIdea(e.target.value)}
                />
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => setShowSOS(false)}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-white/50 hover:text-white text-sm transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => setSosStep("confirm")}
                    disabled={!sosIdea.trim()}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white font-medium text-sm disabled:opacity-50 transition-all"
                  >
                    Continue
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="text-3xl text-center mb-3">🤔</div>
                <h3 className="text-lg font-bold text-white text-center mb-1">Does it help</h3>
                <p className="text-center text-violet-300 font-semibold text-lg mb-4">Project Diamond?</p>
                <p className="text-xs text-white/30 text-center mb-4 px-2">{sosIdea}</p>
                <div className="flex gap-3">
                  <button
                    onClick={async () => {
                      setShowSOS(false);
                    }}
                    className="flex-1 px-4 py-3 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-medium text-sm hover:bg-emerald-500/30 transition-all"
                  >
                    YES ✅
                  </button>
                  <button
                    onClick={async () => {
                      await saveParkingLot(sosIdea);
                      setShowSOS(false);
                    }}
                    className="flex-1 px-4 py-3 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-400 font-medium text-sm hover:bg-rose-500/30 transition-all"
                  >
                    NO ❌
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ═══ JOURNAL MODAL ═══ */}
      {showJournal && (
        <JournalModal
          initial={journal.find((e) => e.date === today)}
          onSave={saveJournal}
          onClose={() => setShowJournal(false)}
        />
      )}

      {/* ═══ PARKING NOTIFICATION ═══ */}
      {showParkingNotif && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-orange-500/20 border border-orange-500/30 backdrop-blur-sm rounded-xl px-5 py-3 text-sm text-orange-300 shadow-xl animate-float">
          🅿️ Added to Parking Lot. See you after {fmtDate(endDate)}.
        </div>
      )}
    </div>
  );
}

// ─── Weekly Review Form ───
function WeeklyReviewForm({
  week, initial, onSave,
}: {
  week: number;
  initial?: WeeklyReview;
  onSave: (r: WeeklyReview) => void;
}) {
  const [form, setForm] = useState<WeeklyReview>(
    initial ?? {
      week, impressions: 0, clicks: 0, messages: 0, orders: 0,
      biggestWin: "", biggestMistake: "", nextWeekGoal: "", date: todayISO(),
    }
  );
  const [saved, setSaved] = useState(!!initial);

  function update<K extends keyof WeeklyReview>(key: K, value: WeeklyReview[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  async function handleSave() {
    await onSave({ ...form, date: todayISO() });
    setSaved(true);
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {(["impressions", "clicks", "messages", "orders"] as const).map((field) => (
          <div key={field}>
            <label className="text-[11px] text-white/30 uppercase tracking-wider block mb-1">
              {field}
            </label>
            <input
              type="number"
              value={form[field]}
              onChange={(e) => update(field, Number(e.target.value))}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-violet-500/50 transition-all"
            />
          </div>
        ))}
      </div>
      {(["biggestWin", "biggestMistake", "nextWeekGoal"] as const).map((field) => (
        <div key={field}>
          <label className="text-[11px] text-white/30 uppercase tracking-wider block mb-1">
            {field.replace(/([A-Z])/g, " $1").trim()}
          </label>
          <input
            type="text"
            value={form[field]}
            onChange={(e) => update(field, e.target.value)}
            placeholder={
              field === "biggestWin" ? "What went well?" :
              field === "biggestMistake" ? "What went wrong?" :
              "What will you achieve next week?"
            }
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-white/20 outline-none focus:border-violet-500/50 transition-all"
          />
        </div>
      ))}
      <button
        onClick={handleSave}
        className={`w-full py-2.5 rounded-xl font-medium text-sm transition-all ${
          saved
            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
            : "bg-violet-500/20 text-violet-400 border border-violet-500/30 hover:bg-violet-500/30"
        }`}
      >
        {saved ? "Saved ✓" : "Save Review"}
      </button>
    </div>
  );
}

// ─── Journal Modal ───
function JournalModal({
  initial, onSave, onClose,
}: {
  initial?: JournalEntry;
  onSave: (e: JournalEntry) => void;
  onClose: () => void;
}) {
  const [built, setBuilt] = useState(initial?.built ?? "");
  const [distracted, setDistracted] = useState(initial?.distracted ?? "");
  const [willBuild, setWillBuild] = useState(initial?.willBuild ?? "");

  function handleSave() {
    onSave({ date: todayISO(), built, distracted, willBuild });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="rounded-2xl bg-[#1a1040] border border-white/10 p-6 w-full max-w-md shadow-2xl">
        <div className="text-3xl text-center mb-3">📝</div>
        <h3 className="text-lg font-bold text-white text-center mb-4">Daily Journal</h3>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-white/40 block mb-1.5 font-medium">
              What did I build today?
            </label>
            <textarea
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 outline-none focus:border-violet-500/50 transition-all resize-none"
              rows={2}
              value={built}
              onChange={(e) => setBuilt(e.target.value)}
              placeholder="Built a new feature..."
            />
          </div>
          <div>
            <label className="text-xs text-white/40 block mb-1.5 font-medium">
              What distracted me today?
            </label>
            <textarea
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 outline-none focus:border-violet-500/50 transition-all resize-none"
              rows={2}
              value={distracted}
              onChange={(e) => setDistracted(e.target.value)}
              placeholder="Social media, notifications..."
            />
          </div>
          <div>
            <label className="text-xs text-white/40 block mb-1.5 font-medium">
              What will I build tomorrow?
            </label>
            <textarea
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 outline-none focus:border-violet-500/50 transition-all resize-none"
              rows={2}
              value={willBuild}
              onChange={(e) => setWillBuild(e.target.value)}
              placeholder="Plan your next move..."
            />
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-white/50 hover:text-white text-sm transition-colors"
          >
            Close
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white font-medium text-sm transition-all hover:opacity-90"
          >
            Save Journal
          </button>
        </div>
      </div>
    </div>
  );
}
