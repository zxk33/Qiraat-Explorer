export default function Loading() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[var(--study-max)] items-center justify-center px-5 py-16 text-center md:px-8">
      <div role="status" aria-live="polite">
        <div className="mx-auto mb-5 h-9 w-9 rounded-full border border-app-border border-t-app-accent motion-safe:animate-spin" />
        <p className="font-reading text-[15px] text-app-text">Opening…</p>
        <p className="mt-2 text-[13px] text-app-muted">
          Preparing the reading view.
        </p>
      </div>
    </main>
  );
}
