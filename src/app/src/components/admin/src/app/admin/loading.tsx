export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070d1f] px-4 py-6 text-slate-900 dark:text-white">
      <div className="mx-auto max-w-5xl space-y-5 animate-pulse">
        <div className="h-24 rounded-3xl bg-gradient-to-r from-[#0f1b3d] via-[#7c3aed]/60 to-[#db2777]/60" />
        <div className="flex gap-2">
          <div className="h-10 w-28 rounded-xl bg-slate-200 dark:bg-white/10" />
          <div className="h-10 w-28 rounded-xl bg-slate-200 dark:bg-white/10" />
          <div className="h-10 w-28 rounded-xl bg-slate-200 dark:bg-white/10" />
        </div>
        <div className="h-64 rounded-3xl bg-slate-200 dark:bg-white/5" />
      </div>
    </div>
  );
}
