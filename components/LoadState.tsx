/** Loading, failed and empty states shared by the lesson pages. */
export default function LoadState({ status, onRetry }: { status: 'loading' | 'error'; onRetry: () => void }) {
  if (status === 'loading') {
    return (
      <p role="status" className="flex items-center gap-3 py-16 text-lg text-muted">
        <span className="h-6 w-6 animate-spin rounded-full border-4 border-line border-t-cobalt" />
        Loading the words…
      </p>
    );
  }
  return (
    <div role="alert" className="max-w-lg rounded-3xl bg-red-soft p-6">
      <p className="text-lg font-bold">The words didn’t load.</p>
      <p className="mt-1">Check your connection, then try again.</p>
      <button onClick={onRetry} className="mt-4 rounded-xl bg-ink px-5 py-2.5 font-bold text-white hover:bg-cobalt-deep">
        Try again
      </button>
    </div>
  );
}
