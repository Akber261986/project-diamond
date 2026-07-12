import Link from "next/link";
import Dashboard from "./components/dashboard";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0b1a] via-[#1a1040] to-[#0d1628]">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-40" />
      <div className="relative">
        <main className="flex w-full max-w-2xl flex-col items-center gap-6 py-10 px-4 mx-auto">
          <Dashboard />
          <div className="flex gap-3 w-full">
            <Link
              href="/add_tasks"
              className="flex-1 text-center py-3 rounded-xl border border-white/10 text-white/60 hover:text-white hover:bg-white/5 text-sm transition-all"
            >
              + Add Task
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}
