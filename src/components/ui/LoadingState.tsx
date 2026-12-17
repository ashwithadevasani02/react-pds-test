export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 text-sm text-gray-500 dark:text-gray-400">
      <span
        aria-hidden="true"
        className="size-5 animate-spin rounded-full border-2 border-gray-300 border-t-purple-600 dark:border-gray-700 dark:border-t-purple-400"
      />
      {label}
    </div>
  );
}
