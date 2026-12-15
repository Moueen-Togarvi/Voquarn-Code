export default function AdminLoading() {
  return (
    <main className="admin-light flex min-h-dvh items-center justify-center bg-[var(--background)]" aria-busy="true" aria-label="Loading admin">
      <div className="text-sm text-[var(--muted)]">Loading admin…</div>
    </main>
  );
}
