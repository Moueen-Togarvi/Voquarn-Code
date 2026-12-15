export default function AboutLoading() {
  return (
    <main className="n-wrap flex min-h-[50svh] items-center justify-center py-24" aria-busy="true" aria-label="Loading page">
      <div className="flex items-center gap-3 text-sm text-[var(--ink-2)]">
        <span className="size-2 animate-pulse rounded-full bg-[var(--accent-from)]" aria-hidden="true" />
        Loading
      </div>
    </main>
  );
}
