export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-32 pb-20 space-y-10 animate-pulse">
      <div className="space-y-4 max-w-2xl">
        <div className="h-6 w-56 rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-12 w-full rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-6 w-4/5 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="h-72 rounded-3xl bg-zinc-200 dark:bg-zinc-900" />
        <div className="h-72 rounded-3xl bg-zinc-200 dark:bg-zinc-900" />
      </div>
    </div>
  );
}
